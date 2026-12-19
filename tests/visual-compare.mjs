import fs from 'node:fs';
import path from 'node:path';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
import { chromium } from 'playwright';

const BASE_URL = 'http://127.0.0.1:3000';
const OUT_DIR = path.resolve('research/comparisons');
const REF_DIR = path.resolve('research/reference');

fs.mkdirSync(OUT_DIR, { recursive: true });

function comparePng(localPath, refPath, diffPath) {
  if (!fs.existsSync(refPath)) {
    return { compared: false, reason: 'Reference image missing', diffPercent: null };
  }
  const imgA = PNG.sync.read(fs.readFileSync(localPath));
  const imgB = PNG.sync.read(fs.readFileSync(refPath));
  const width = Math.min(imgA.width, imgB.width);
  const height = Math.min(imgA.height, imgB.height);

  const crop = (img) => {
    if (img.width === width && img.height === height) return img.data;
    const out = Buffer.alloc(width * height * 4);
    for (let y = 0; y < height; y++) {
      const srcOffset = y * img.width * 4;
      const dstOffset = y * width * 4;
      img.data.copy(out, dstOffset, srcOffset, srcOffset + width * 4);
    }
    return out;
  };

  const diff = new PNG({ width, height });
  const mismatched = pixelmatch(crop(imgA), crop(imgB), diff.data, width, height, {
    threshold: 0.12,
    includeAA: false,
  });
  fs.writeFileSync(diffPath, PNG.sync.write(diff));

  // Header strip comparison (top 70px structural chrome excluding background media variation)
  const headerH = Math.min(70, height);
  const headerDiff = new PNG({ width, height: headerH });
  const headerMismatched = pixelmatch(
    crop(imgA).subarray(0, width * headerH * 4),
    crop(imgB).subarray(0, width * headerH * 4),
    headerDiff.data,
    width,
    headerH,
    { threshold: 0.15, includeAA: false }
  );

  return {
    compared: true,
    dimensionsLocal: `${imgA.width}x${imgA.height}`,
    dimensionsRef: `${imgB.width}x${imgB.height}`,
    totalPixels: width * height,
    mismatchedPixels: mismatched,
    diffPercent: Number(((mismatched / (width * height)) * 100).toFixed(2)),
    headerDiffPercent: Number(((headerMismatched / (width * headerH)) * 100).toFixed(2)),
  };
}

async function run() {
  const browser = await chromium.launch({ headless: true, channel: 'chrome' });
  const results = [];

  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    const captureState = async (name, url, refFile, viewport, setupFn) => {
      await page.setViewportSize(viewport);
      await page.goto(`${BASE_URL}${url}`, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      // Dismiss cookie banner if present so comparison doesn't flag toast difference
      await page.evaluate(() => {
        try {
          window.localStorage.setItem('hp_cookie_notice_dismissed', '1');
        } catch {}
      });
      await page.waitForTimeout(1200);

      if (setupFn) {
        await setupFn(page);
      }

      const metrics = await page.evaluate(() => {
        const header = document.querySelector('header');
        const h1 = document.querySelector('h1');
        const h2 = document.querySelector('h2');
        const content = document.getElementById('content');
        const h1Style = h1 ? getComputedStyle(h1) : null;
        const h2Style = h2 ? getComputedStyle(h2) : null;
        const bodyStyle = getComputedStyle(document.body);
        return {
          headerHeight: header ? Math.round(header.getBoundingClientRect().height) : null,
          h1Text: h1?.textContent?.trim()?.slice(0, 60) || null,
          h1Font: h1Style?.fontFamily || null,
          h1Size: h1Style?.fontSize || null,
          h1Weight: h1Style?.fontWeight || null,
          h2Size: h2Style?.fontSize || null,
          bodyFont: bodyStyle.fontFamily,
          surfaceBg: content ? getComputedStyle(content).backgroundColor : null,
          overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        };
      });

      const localPng = path.join(OUT_DIR, `local-${name}.png`);
      await page.screenshot({ path: localPng, fullPage: false });
      const diffStats = comparePng(
        localPng,
        path.join(REF_DIR, refFile),
        path.join(OUT_DIR, `diff-${name}.png`)
      );

      results.push({ name, url, viewport: `${viewport.width}x${viewport.height}`, refFile, ...metrics, ...diffStats });
    };

    await captureState('home-1440', '/home', 'hp-home-initial.png', { width: 1440, height: 900 }, async (p) => {
      const dismissBtn = p.locator('button[aria-label="Dismiss cookie notice"]');
      if (await dismissBtn.count()) await dismissBtn.click();
    });

    await captureState('home-390', '/home', 'hp-home-390x844.png', { width: 390, height: 844 }, async (p) => {
      const dismissBtn = p.locator('button[aria-label="Dismiss cookie notice"]');
      if (await dismissBtn.count()) await dismissBtn.click();
    });

    await captureState('menu-390', '/home', 'hp-menu-390x844.png', { width: 390, height: 844 }, async (p) => {
      await p.getByTestId('menu-toggle').click();
      await p.waitForTimeout(1300);
    });

    await captureState('video-modal-1440', '/home', 'hp-home-video-modal.png', { width: 1440, height: 900 }, async (p) => {
      await p.getByTestId('hero-slide-0').locator('[data-cursor="play"]').click();
      await p.waitForTimeout(450);
    });

    await captureState('work-1440', '/work', 'hp-work-1440.png', { width: 1440, height: 900 });

    await captureState('work-dark-1440', '/work', 'hp-work-dark-1440.png', { width: 1440, height: 900 }, async (p) => {
      await p.getByTestId('theme-toggle').click();
      await p.waitForTimeout(550);
    });
    // Reset dark mode cleanly after capture
    await page.getByTestId('theme-toggle').click();
    await page.waitForTimeout(400);

    await captureState('services-1440', '/our-services', 'hp-our-services-1440.png', { width: 1440, height: 900 });
    await captureState('about-1440', '/about', 'hp-about-1440.png', { width: 1440, height: 900 });
    await captureState('blog-1440', '/blog-page', 'hp-blog-page-1440.png', { width: 1440, height: 900 });
    await captureState('offer-1440', '/get-an-offer', 'hp-get-an-offer-1440.png', { width: 1440, height: 900 });
    await captureState('project-edf-1440', '/projects/edf-les-surprises', 'hp-project-edf-1440.png', { width: 1440, height: 900 });

    const outJson = path.join(OUT_DIR, 'visual-report.json');
    fs.writeFileSync(outJson, JSON.stringify({ generatedAt: new Date().toISOString(), states: results }, null, 2));
    console.log(JSON.stringify(results, null, 2));
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
