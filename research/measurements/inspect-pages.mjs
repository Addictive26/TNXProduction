import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const req = createRequire('d:/TNXProduction/Antigravity-Environment-Verification/package.json');
const { chromium } = req('playwright');

const outRef = 'd:/TNXProduction/research/reference';
const outMeas = 'd:/TNXProduction/research/measurements';
fs.mkdirSync(outRef, { recursive: true });
fs.mkdirSync(outMeas, { recursive: true });

const routes = [
  { slug: 'work', url: 'https://www.handplayed.co/work' },
  { slug: 'our-services', url: 'https://www.handplayed.co/our-services' },
  { slug: 'about', url: 'https://www.handplayed.co/about' },
  { slug: 'blog-page', url: 'https://www.handplayed.co/blog-page' },
  { slug: 'get-an-offer', url: 'https://www.handplayed.co/get-an-offer' },
  { slug: 'project-edf', url: 'https://www.handplayed.co/projects/edf-les-surprises' },
];

const browser = await chromium.launch({ headless: true });
const report = {};

for (const r of routes) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(r.url, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => document.querySelector('#consent-cookies')?.click());
  await page.waitForTimeout(1400);
  await page.screenshot({ path: path.join(outRef, `hp-${r.slug}-1440.png`) });
  await page.screenshot({ path: path.join(outRef, `hp-${r.slug}-full.png`), fullPage: true });

  const info = await page.evaluate(() => {
    const h1 = [...document.querySelectorAll('h1')].map(el => ({
      text: el.textContent?.trim(),
      cls: el.className,
      font: getComputedStyle(el).fontFamily,
      size: getComputedStyle(el).fontSize,
      lh: getComputedStyle(el).lineHeight,
      fw: getComputedStyle(el).fontWeight,
      col: getComputedStyle(el).color
    }));
    const h2 = [...document.querySelectorAll('h2, h3')].slice(0, 15).map(el => ({
      tag: el.tagName,
      text: el.textContent?.trim(),
      cls: el.className,
      font: getComputedStyle(el).fontFamily,
      size: getComputedStyle(el).fontSize,
      lh: getComputedStyle(el).lineHeight
    }));
    const sections = [...document.querySelectorAll('main > *, .main-wrapper > *, section')].slice(0, 20).map(el => ({
      tag: el.tagName,
      cls: el.className,
      rect: el.getBoundingClientRect().toJSON(),
      bg: getComputedStyle(el).backgroundColor
    }));
    const navOfferRect = document.querySelector('.button__outer-wrap.navigation')?.getBoundingClientRect().toJSON() || null;
    const inlineScripts = [...document.scripts].filter(s => !s.src && s.textContent?.trim()).map(s => s.textContent.trim());
    const textPreview = document.body.innerText.slice(0, 3000);
    return { title: document.title, url: location.href, scrollH: document.documentElement.scrollHeight, h1, h2, sections, navOfferRect, inlineScripts, textPreview };
  });
  report[r.slug] = info;
  await ctx.close();
}

await browser.close();
fs.writeFileSync(path.join(outMeas, 'hp-internal-pages.json'), JSON.stringify(report, null, 2));
console.log('Done capturing internal pages:', Object.keys(report));