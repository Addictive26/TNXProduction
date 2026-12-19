import fs from 'node:fs';
import { createRequire } from 'node:module';

const req = createRequire('d:/TNXProduction/Antigravity-Environment-Verification/package.json');
const { chromium } = req('playwright');

const browser = await chromium.launch({ headless: true, channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

const catalog = {};

// 1. /work full project cards
await page.goto('https://www.handplayed.co/work', { waitUntil: 'domcontentloaded', timeout: 45000 });
await page.waitForTimeout(1500);
catalog.workProjects = await page.evaluate(() => {
  return [...document.querySelectorAll('.projects__collection-outer.is-desktop .projects__item-wrapper')].map((item, i) => {
    const link = item.querySelector('a[href*="/projects/"]');
    const title = item.querySelector('.project__item-heading')?.textContent?.trim();
    const descs = [...item.querySelectorAll('.project__single-headline')].map(e => e.textContent?.trim()).filter(Boolean);
    const posterImg = item.querySelector('img.projects__mobile-thumbnail')?.getAttribute('src') || null;
    const vid = item.querySelector('video')?.getAttribute('src') || null;
    const iframeSrc = item.querySelector('iframe')?.getAttribute('src') || null;
    return { index: i, title, descs, href: link?.getAttribute('href'), posterImg, vid, iframeSrc };
  });
});

// 2. /our-services full categories & subservices & click styles
await page.goto('https://www.handplayed.co/our-services', { waitUntil: 'domcontentloaded', timeout: 45000 });
await page.waitForTimeout(1500);
catalog.services = await page.evaluate(() => {
  const desktopItems = [...document.querySelectorAll('.services__colection-item')].map(el => ({
    title: el.querySelector('h2, .p-leading, [class*="heading"]')?.textContent?.trim(),
    subservices: [...el.querySelectorAll('.services__subservice-single-item:not(.is--separator)')].map(s => s.textContent?.trim()).filter(Boolean),
    bgImg: el.querySelector('img')?.getAttribute('src') || null
  }));
  const mobAccordion = [...document.querySelectorAll('.services__accordion-wrapper [class*="accordion"], .services__single-wrapper')].map(e => e.textContent?.trim()).filter(Boolean);
  return {
    heroDesc: document.querySelector('.p-body.is--serivses-description, .section_hero.is--services p')?.textContent?.trim(),
    desktopItems,
    mobAccordion: mobAccordion.slice(0, 12)
  };
});

// 3. /about team, awards, clients, testimonials, showreel
await page.goto('https://www.handplayed.co/about', { waitUntil: 'domcontentloaded', timeout: 45000 });
await page.waitForTimeout(1500);
catalog.about = await page.evaluate(() => {
  const crew = [...document.querySelectorAll('.crew__item, .crew__parent .w-dyn-item, [class*="member"]')].filter(e => e.querySelector('img')).slice(0, 12).map(m => ({
    text: m.innerText?.trim(),
    img: m.querySelector('img')?.getAttribute('src')
  }));
  const awards = [...document.querySelectorAll('.swiper-slide.is--slider-awards .slide-inner-wrapper')].map(a => ({
    text: a.innerText?.trim(),
    img: a.querySelector('img')?.getAttribute('src')
  }));
  const inShort = document.querySelector('.section_in-short, [class*="short"]')?.innerText?.trim();
  const testimonials = [...document.querySelectorAll('.swiper-slide.is--testimonials:not(.swiper-slide-duplicate)')].map(t => t.innerText?.trim());
  const showreelIframe = document.querySelector('.section_hero.is--about iframe, .cms-video-modal iframe')?.getAttribute('src');
  return { crew, awards, inShort, testimonials, showreelIframe };
});

// 4. /get-an-offer select options & step headings
await page.goto('https://www.handplayed.co/get-an-offer', { waitUntil: 'domcontentloaded', timeout: 45000 });
await page.waitForTimeout(1200);
catalog.offerOptions = await page.evaluate(() => {
  const selects = [...document.querySelectorAll('select')].map(s => ({
    id: s.id, name: s.name, options: [...s.options].map(o => ({ value: o.value, text: o.text }))
  }));
  return { selects };
});

// 5. /blog detail sample & /blog-page article cards
await page.goto('https://www.handplayed.co/blog-page', { waitUntil: 'domcontentloaded', timeout: 45000 });
await page.waitForTimeout(1200);
catalog.blogCards = await page.evaluate(() => {
  return [...document.querySelectorAll('.blog_item, .blog__item-single')].slice(0, 20).map(card => ({
    href: card.querySelector('a[href]')?.getAttribute('href'),
    title: card.querySelector('.blog__thumbnail-heading')?.textContent?.trim(),
    type: card.querySelector('.p-small:not(.is-date):not(.is-read-time)')?.textContent?.trim(),
    date: card.querySelector('.is-date, .real-date')?.textContent?.trim(),
    img: card.querySelector('img')?.getAttribute('src')
  }));
});

await page.goto('https://www.handplayed.co/blog/heartbreak-into-art-behind-our-award-winning-campaign-for-payhawk', { waitUntil: 'domcontentloaded', timeout: 45000 });
await page.waitForTimeout(1200);
await page.evaluate(() => document.querySelector('#consent-cookies')?.click());
await page.waitForTimeout(300);
await page.screenshot({ path: 'd:/TNXProduction/research/reference/hp-blog-detail-1440.png' });
catalog.blogDetailSample = await page.evaluate(() => ({
  title: document.querySelector('h1')?.textContent?.trim(),
  info: document.querySelector('.blog__single-information')?.innerText?.trim(),
  paragraphsCount: document.querySelectorAll('.blog__content p').length,
  firstParagraphs: [...document.querySelectorAll('.blog__content p, .blog__content h2, .blog__content h3')].slice(0, 6).map(e => e.textContent?.trim())
}));

await ctx.close();
await browser.close();
fs.writeFileSync('d:/TNXProduction/research/measurements/hp-catalog.json', JSON.stringify(catalog, null, 2));
console.log('Catalog extracted:', Object.keys(catalog), 'workProjects:', catalog.workProjects.length, 'blogCards:', catalog.blogCards.length);
