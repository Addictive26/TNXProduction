import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const BASE_URL = 'http://127.0.0.1:3000';
const OUT_FILE = path.resolve('research/comparisons/responsive-report.json');

const VIEWPORTS = [
  { width: 320, height: 568, label: 'SE portrait' },
  { width: 360, height: 800, label: 'Android compact' },
  { width: 375, height: 812, label: 'iPhone mini' },
  { width: 390, height: 844, label: 'iPhone standard' },
  { width: 414, height: 896, label: 'iPhone Plus' },
  { width: 430, height: 932, label: 'iPhone Pro Max' },
  { width: 768, height: 1024, label: 'Tablet portrait' },
  { width: 820, height: 1180, label: 'Tablet air portrait' },
  { width: 1024, height: 768, label: 'Tablet landscape' },
  { width: 1280, height: 800, label: 'Laptop 13"' },
  { width: 1366, height: 768, label: 'Laptop HD' },
  { width: 1440, height: 900, label: 'Desktop baseline' },
  { width: 1536, height: 864, label: 'Desktop scaled' },
  { width: 1920, height: 1080, label: 'Desktop FHD' },
  { width: 2560, height: 1440, label: 'Desktop QHD' },
  { width: 844, height: 390, label: 'Mobile landscape' },
];

const ROUTES = [
  '/home',
  '/work',
  '/our-services',
  '/about',
  '/blog-page',
  '/get-an-offer',
  '/projects/edf-les-surprises',
];

async function run() {
  const browser = await chromium.launch({ headless: true, channel: 'chrome' });
  const results = [];
  let failures = 0;

  try {
    const context = await browser.newContext();
    const page = await context.newPage();

    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });

      for (const route of ROUTES) {
        await page.goto(`${BASE_URL}${route}`, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(350);

        const audit = await page.evaluate(() => {
          const doc = document.documentElement;
          const overflowX = doc.scrollWidth > doc.clientWidth;
          const header = document.querySelector('header');
          const headerRect = header?.getBoundingClientRect();
          const h1 = document.querySelector('h1');
          const h1Rect = h1?.getBoundingClientRect();
          return {
            scrollWidth: doc.scrollWidth,
            clientWidth: doc.clientWidth,
            overflowX,
            headerHeight: headerRect ? Math.round(headerRect.height) : null,
            h1VisibleWidth: h1Rect ? Math.round(h1Rect.width) : null,
          };
        });

        if (audit.overflowX) failures++;
        results.push({
          viewport: `${vp.width}x${vp.height}`,
          label: vp.label,
          route,
          ...audit,
        });
      }
    }

    const summary = {
      generatedAt: new Date().toISOString(),
      totalChecks: results.length,
      overflowFailures: failures,
      results,
    };

    fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
    fs.writeFileSync(OUT_FILE, JSON.stringify(summary, null, 2));
    console.log(JSON.stringify({ totalChecks: results.length, overflowFailures: failures }, null, 2));
    if (failures > 0) {
      console.error('Overflow issues detected:', results.filter((r) => r.overflowX));
      process.exitCode = 1;
    }
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
