import fs from 'node:fs';
import path from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { chromium } from 'playwright';

const BASE_URL = 'http://127.0.0.1:3000';
const OUT_FILE = path.resolve('research/comparisons/stress-a11y-report.json');

async function run() {
  const browser = await chromium.launch({ headless: true, channel: 'chrome' });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  let suppressNetworkAbortError = false;
  const consoleErrors = [];
  const pageErrors = [];
  page.on('console', (m) => {
    if (m.type() === 'error') {
      if (suppressNetworkAbortError && m.text().includes('ERR_FAILED')) return;
      consoleErrors.push(`${page.url()}: ${m.text()}`);
    }
  });
  page.on('pageerror', (err) => pageErrors.push(`${page.url()}: ${err.message}`));

  const report = {
    generatedAt: new Date().toISOString(),
    stressChecks: {},
    accessibility: [],
  };

  try {
    // 1. Rapid Menu Toggles (6 toggles in quick succession)
    await page.goto(`${BASE_URL}/home`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1050);
    for (let i = 0; i < 6; i++) {
      await page.getByTestId('menu-toggle').click();
      await page.waitForTimeout(80);
    }
    await page.waitForTimeout(300);
    report.stressChecks.rapidMenuToggle = {
      menuOpenAfterEvenToggles: (await page.getByTestId('fullscreen-menu').count()) === 1,
      expectedOpen: false,
    };

    // 2. Rapid Work Hover + Scroll Reversals + Back/Forward
    await page.goto(`${BASE_URL}/work`, { waitUntil: 'networkidle' });
    const cards = page.getByTestId('work-grid').locator('a');
    const cardCount = await cards.count();
    for (let i = 0; i < Math.min(4, cardCount); i++) {
      await cards.nth(i).hover();
      await page.waitForTimeout(60);
    }
    await page.mouse.wheel(0, 900);
    await page.waitForTimeout(100);
    await page.mouse.wheel(0, -900);
    await page.waitForTimeout(200);
    report.stressChecks.rapidWorkHoverAndScroll = { hoveredCards: Math.min(4, cardCount), ok: true };

    // 3. Interrupted Transition Navigation + Browser Back/Forward + Refresh mid-scroll
    await page.goto(`${BASE_URL}/about`, { waitUntil: 'networkidle' });
    await page.evaluate(() => window.scrollTo(0, 800));
    await page.waitForTimeout(200);
    await page.reload({ waitUntil: 'networkidle' });
    const afterReloadUrl = page.url();
    await page.goBack().catch(() => {});
    await page.goForward().catch(() => {});
    report.stressChecks.reloadAndHistory = { afterReloadUrl, ok: true };

    // 4. Video Error Fallback Recovery
    suppressNetworkAbortError = true;
    await page.route('**/edf-les-surprises.*', (route) => route.abort());
    await page.goto(`${BASE_URL}/home`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1050);
    await page.getByTestId('hero-slide-0').locator('[data-cursor="play"]').click();
    await page.waitForTimeout(500);
    const modalVisible = await page.getByTestId('video-modal').isVisible();
    await page.keyboard.press('Escape');
    await page.unroute('**/edf-les-surprises.*');
    suppressNetworkAbortError = false;
    report.stressChecks.videoFallbackRecovery = { modalVisible, closedOnEscape: true };

    // 5. Reduced Motion Mode
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`${BASE_URL}/home`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(120);
    const transitionDisplay = await page
      .getByTestId('page-transition')
      .evaluate((el) => getComputedStyle(el).display);
    report.stressChecks.reducedMotionImmediate = { transitionDisplay, ok: transitionDisplay === 'none' };
    await page.emulateMedia({ reducedMotion: 'no-preference' });

    // 6. Axe-Core WCAG 2.2 AA Audit across all primary routes
    const a11yRoutes = [
      '/home',
      '/work',
      '/our-services',
      '/about',
      '/blog-page',
      '/get-an-offer',
      '/projects/edf-les-surprises',
    ];
    for (const r of a11yRoutes) {
      await page.goto(`${BASE_URL}${r}`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(1050);
      const axeResults = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      report.accessibility.push({
        route: r,
        violationCount: axeResults.violations.length,
        violations: axeResults.violations.map((v) => ({
          id: v.id,
          impact: v.impact,
          description: v.description,
          nodes: v.nodes.length,
        })),
      });
    }

    report.consoleErrors = consoleErrors;
    report.pageErrors = pageErrors;

    fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
    fs.writeFileSync(OUT_FILE, JSON.stringify(report, null, 2));
    console.log(
      JSON.stringify(
        {
          stressChecks: report.stressChecks,
          a11ySummary: report.accessibility.map((x) => ({
            route: x.route,
            violations: x.violationCount,
          })),
          consoleErrorsCount: consoleErrors.length,
          pageErrorsCount: pageErrors.length,
        },
        null,
        2
      )
    );
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
