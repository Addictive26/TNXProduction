import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const BASE_URL = 'http://127.0.0.1:3000';
const CHECKPOINTS = [0, 50, 100, 200, 300, 500, 750, 1000, 1500];
const OUT_FILE = path.resolve('research/comparisons/motion-report.json');

async function sampleCheckpoints(page, selector, sampleFn) {
  const start = performance.now();
  const samples = [];
  for (const targetMs of CHECKPOINTS) {
    const elapsed = performance.now() - start;
    if (targetMs > elapsed) {
      await page.waitForTimeout(targetMs - elapsed);
    }
    const val = await page.evaluate(sampleFn, selector);
    samples.push({ tMs: targetMs, actualMs: Math.round(performance.now() - start), val });
  }
  return samples;
}

async function run() {
  const browser = await chromium.launch({ headless: true, channel: 'chrome' });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  const report = { generatedAt: new Date().toISOString(), animations: {} };

  try {
    // 1. Hero Bullet Progress Linearity
    await page.goto(`${BASE_URL}/home`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1200);
    await page.getByTestId('hero-bullet-0').click();
    report.animations.heroBulletProgress = await sampleCheckpoints(
      page,
      '[data-testid="hero-bullet-0"] span span',
      (sel) => {
        const el = document.querySelector(sel);
        if (!el) return null;
        const m = new DOMMatrix(getComputedStyle(el).transform);
        return { scaleX: Number(m.a.toFixed(4)) };
      }
    );

    // 2. Fullscreen Menu Link Stagger & Sibling Hover Dim
    await page.getByTestId('menu-toggle').click();
    report.animations.menuLinkEntrance = await sampleCheckpoints(
      page,
      '[data-testid="fullscreen-menu"] nav ul li a',
      (sel) => {
        const links = Array.from(document.querySelectorAll(sel));
        return links.map((el) => {
          const cs = getComputedStyle(el);
          return {
            opacity: Number(parseFloat(cs.opacity).toFixed(3)),
            transform: cs.transform,
          };
        });
      }
    );

    // Hover link 0 and verify sibling opacity reaches 0.3
    const firstLink = page.getByTestId('fullscreen-menu').getByRole('link', { name: 'Work' });
    const secondLink = page.getByTestId('fullscreen-menu').getByRole('link', { name: 'Services' });
    await firstLink.hover();
    await page.waitForTimeout(320);
    report.animations.menuSiblingDim = {
      hoveredOpacity: await firstLink.evaluate((el) => parseFloat(getComputedStyle(el).opacity)),
      siblingOpacity: await secondLink.evaluate((el) => parseFloat(getComputedStyle(el).opacity)),
    };

    // 3. Page Transition Wipe (trigger exit -> wait for /work)
    const transitionSamplesPromise = sampleCheckpoints(
      page,
      '[data-testid="page-transition"] > div',
      (sel) => {
        const el = document.querySelector(sel);
        const parent = el?.parentElement;
        if (!el || !parent) return null;
        return {
          phase: parent.getAttribute('data-phase'),
          display: getComputedStyle(parent).display,
          transform: getComputedStyle(el).transform,
        };
      }
    );
    await firstLink.click();
    report.animations.pageTransitionWipe = await transitionSamplesPromise;
    await page.waitForURL('**/work', { timeout: 4000 });
    await page.waitForTimeout(1000);

    // 4. Work Dynamic Filter Pill Glide
    await page.getByTestId('work-filter-film').click();
    report.animations.workPillGlide = await sampleCheckpoints(
      page,
      '[role="tablist"] > span',
      (sel) => {
        const el = document.querySelector(sel);
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { left: Math.round(r.left), width: Math.round(r.width) };
      }
    );

    fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
    fs.writeFileSync(OUT_FILE, JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
