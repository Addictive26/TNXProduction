import fs from 'node:fs';
import { createRequire } from 'node:module';

const req = createRequire('d:/TNXProduction/Antigravity-Environment-Verification/package.json');
const { chromium } = req('playwright');

const browser = await chromium.launch({ headless: true, channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

// Check mobile work items & GDPR legal page
await page.goto('https://www.handplayed.co/work', { waitUntil: 'domcontentloaded', timeout: 45000 });
await page.waitForTimeout(1000);
const workAll = await page.evaluate(() => ({
  desktopItems: [...document.querySelectorAll('.projects__collection-outer.is-desktop .projects__item-wrapper')].length,
  mobileItems: [...document.querySelectorAll('.projects__collection-outer.is-mobile .projects__item-wrapper')].map(el => ({
    title: el.querySelector('.project__item-heading')?.textContent?.trim(),
    href: el.querySelector('a[href*="/projects/"]')?.getAttribute('href')
  })),
  navItems: [...document.querySelectorAll('a[href^="/projects/"]')].map(a => a.getAttribute('href'))
}));

// Check an award click on /about to inspect award modal & arrow buttons
await page.goto('https://www.handplayed.co/about', { waitUntil: 'domcontentloaded', timeout: 45000 });
await page.waitForTimeout(1000);
const aboutDetails = await page.evaluate(async () => {
  const expand = document.querySelector('.award__expand-button');
  if (expand) expand.click();
  await new Promise(r => setTimeout(r, 500));
  return {
    clientLogos: [...document.querySelectorAll('.client__logos-single img, .client__logos-single')].map(e => e.getAttribute?.('alt') || e.querySelector?.('img')?.getAttribute('alt') || e.querySelector?.('img')?.getAttribute('src')?.split('_').pop()).slice(0, 12),
    awardModal: [...document.querySelectorAll('[class*="award"][class*="modal"], .cms-modal')].map(e => ({ cls: e.className, op: getComputedStyle(e).opacity, disp: getComputedStyle(e).display }))
  };
});

await ctx.close();
await browser.close();
console.log(JSON.stringify({ workAll, aboutDetails }, null, 2));
