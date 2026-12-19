import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const req = createRequire('d:/TNXProduction/Antigravity-Environment-Verification/package.json');
const { chromium } = req('playwright');

const outRef = 'd:/TNXProduction/research/reference';
const outMeas = 'd:/TNXProduction/research/measurements';

const browser = await chromium.launch({ headless: true, channel: 'chrome' });
const out = {};

try {
  // 1. Cold-load frame & DOM progression (0ms..3600ms)
  const coldCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const coldPage = await coldCtx.newPage();
  const loadTimeline = [];
  let t0 = Date.now();
  coldPage.on('domcontentloaded', () => { t0 = Date.now(); console.log('DCL at', t0); });
  await coldPage.goto('https://www.handplayed.co/home', { waitUntil: 'domcontentloaded', timeout: 45000 });
  const targets = [0, 150, 350, 600, 900, 1200, 1600, 2100, 2800, 3600];
  for (const ms of targets) {
    const wait = Math.max(0, ms - (Date.now() - t0));
    if (wait > 0) await coldPage.waitForTimeout(wait);
    const st = await coldPage.evaluate(() => {
      const pick = (sel) => {
        const el = document.querySelector(sel);
        if (!el) return null;
        const cs = getComputedStyle(el);
        return { rect: el.getBoundingClientRect().toJSON(), op: cs.opacity, tr: cs.transform, br: cs.borderRadius, disp: cs.display, bg: cs.backgroundColor };
      };
      return {
        transition: pick('.transition'),
        transLogo: pick('.transition-logo'),
        fakeHome: pick('.hero-heading-wrap.is-fake-home'),
        homeLoader: pick('.home-loader'),
        sliderComp: pick('.hero__slider-main_component'),
      };
    });
    loadTimeline.push({ targetMs: ms, actualElapsed: Date.now() - t0, ...st });
    if ([0, 350, 900, 1600, 3600].includes(ms)) {
      await coldPage.screenshot({ path: path.join(outRef, `hp-load-${String(ms).padStart(4, '0')}ms.png`) });
    }
  }
  out.loadTimeline = loadTimeline;

  await coldPage.evaluate(() => document.querySelector('#consent-cookies')?.click());
  await coldPage.waitForTimeout(300);

  // Move mouse across hero to inspect custom Play cursor
  await coldPage.mouse.move(720, 450);
  await coldPage.waitForTimeout(650);
  out.cursorHoverPlay = await coldPage.evaluate(() => {
    const c = document.querySelector('.cursor');
    const p = document.querySelector('.curosor-text.is--play');
    return {
      cursorCls: c?.className,
      cursorRect: c?.getBoundingClientRect().toJSON(),
      cursorCss: c ? { w: getComputedStyle(c).width, h: getComputedStyle(c).height, fs: getComputedStyle(c).fontSize, bg: getComputedStyle(c).backgroundColor, op: getComputedStyle(c).opacity, tr: getComputedStyle(c).transform } : null,
      playTextCss: p ? { op: getComputedStyle(p).opacity, fs: getComputedStyle(p).fontSize, w: getComputedStyle(p).width, h: getComputedStyle(p).height } : null
    };
  });
  await coldPage.screenshot({ path: path.join(outRef, 'hp-home-cursor-play.png') });

  // Collect all 6 projects + bullets + slide typography
  out.allSlides = await coldPage.evaluate(() => {
    const bullets = [...document.querySelectorAll('.swiper-bullet')];
    const bulletNames = [...document.querySelectorAll('.home__slider-name')];
    const slides = [...document.querySelectorAll('.swiper-slide:not(.swiper-slide-duplicate)')];
    return {
      slideCount: slides.length,
      bullets: bullets.map((b, i) => ({
        idx: i, cls: b.className, rect: b.getBoundingClientRect().toJSON(),
        label: bulletNames[i]?.textContent?.trim(),
        labelCss: bulletNames[i] ? { font: getComputedStyle(bulletNames[i]).fontFamily, size: getComputedStyle(bulletNames[i]).fontSize, col: getComputedStyle(bulletNames[i]).color } : null
      })),
      slides: slides.map((s, i) => {
        const vid = s.querySelector('video');
        const ifr = s.querySelector('iframe');
        const link = s.querySelector('a[href*="/projects/"]');
        const headings = [...s.querySelectorAll('h1,h2,h3,.home__heading,.is--lighter,.project-title')].map(h => ({
          tag: h.tagName, cls: h.className, text: h.textContent?.trim(),
          font: getComputedStyle(h).fontFamily, size: getComputedStyle(h).fontSize, lh: getComputedStyle(h).lineHeight, fw: getComputedStyle(h).fontWeight, col: getComputedStyle(h).color
        }));
        return {
          idx: i, videoSrc: vid?.getAttribute('src') || null, vimeoSrc: ifr?.getAttribute('src') || null,
          projectHref: link?.getAttribute('href') || null,
          headings,
          catText: [...s.querySelectorAll('*')].filter(el => el.children.length === 0 && /commercial|film|music|social/i.test(el.textContent || '')).slice(0, 3).map(el => ({
            cls: el.className, text: el.textContent?.trim(), font: getComputedStyle(el).fontFamily, size: getComputedStyle(el).fontSize, ls: getComputedStyle(el).letterSpacing, col: getComputedStyle(el).color
          }))
        };
      })
    };
  });

  // Trigger Play modal cleanly
  await coldPage.mouse.click(720, 450);
  await coldPage.waitForTimeout(700);
  await coldPage.screenshot({ path: path.join(outRef, 'hp-home-video-modal.png') });
  out.modalInfo = await coldPage.evaluate(() => {
    const showModal = document.querySelector('.cms-video-modal.show');
    return showModal ? {
      cls: showModal.className, rect: showModal.getBoundingClientRect().toJSON(),
      bg: getComputedStyle(showModal).backgroundColor,
      wrapperRect: showModal.querySelector('.modal__video-wrapper')?.getBoundingClientRect().toJSON(),
      iframeSrc: showModal.querySelector('iframe')?.getAttribute('src'),
      closeRect: showModal.querySelector('.modal__close-wrapper')?.getBoundingClientRect().toJSON()
    } : null;
  });
  await coldCtx.close();

  // 2. Mobile 390x844
  const mobCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const mobPage = await mobCtx.newPage();
  await mobPage.goto('https://www.handplayed.co/home', { waitUntil: 'domcontentloaded', timeout: 45000 });
  await mobPage.waitForTimeout(2500);
  await mobPage.evaluate(() => document.querySelector('#consent-cookies')?.click());
  await mobPage.waitForTimeout(300);
  await mobPage.screenshot({ path: path.join(outRef, 'hp-home-390x844.png') });
  out.mobHome = await mobPage.evaluate(() => ({
    scrollW: document.documentElement.scrollWidth, clientW: document.documentElement.clientWidth, scrollH: document.documentElement.scrollHeight,
    navRect: document.querySelector('.nav')?.getBoundingClientRect().toJSON(),
    heading: [...document.querySelectorAll('.swiper-slide-active h2, .swiper-slide-active .home__heading')].map(e => ({
      text: e.textContent?.trim(), size: getComputedStyle(e).fontSize, lh: getComputedStyle(e).lineHeight, rect: e.getBoundingClientRect().toJSON()
    })),
    bulletRects: [...document.querySelectorAll('.swiper-bullet')].map(b => b.getBoundingClientRect().toJSON())
  }));
  await mobPage.evaluate(() => document.querySelector('.nav__menu--inner-wrapper')?.click());
  await mobPage.waitForTimeout(1400);
  await mobPage.screenshot({ path: path.join(outRef, 'hp-menu-390x844.png') });
  await mobCtx.close();

  // 3. Services click + Work filters & Dark mode + Blog posts + Get-an-offer fields
  const intCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const intPage = await intCtx.newPage();
  await intPage.goto('https://www.handplayed.co/our-services', { waitUntil: 'domcontentloaded', timeout: 45000 });
  await intPage.waitForTimeout(1800);
  await intPage.evaluate(() => document.querySelector('#consent-cookies')?.click());
  out.serviceFirstClick = await intPage.evaluate(async () => {
    const t = document.querySelector('.services__single-wrapper');
    if (t) t.click();
    await new Promise(r => setTimeout(r, 700));
    return {
      clickedClass: t?.className || null,
      visiblePanels: [...document.querySelectorAll('.services__subservice-single-item, .services__colection-item')].slice(0, 20).map(e => ({
        cls: e.className, text: e.textContent?.trim().slice(0, 120), rect: e.getBoundingClientRect().toJSON()
      }))
    };
  });
  await intPage.screenshot({ path: path.join(outRef, 'hp-our-services-clicked.png') });

  await intPage.goto('https://www.handplayed.co/work', { waitUntil: 'domcontentloaded', timeout: 45000 });
  await intPage.waitForTimeout(1800);
  out.workInventory = await intPage.evaluate(() => ({
    filters: [...document.querySelectorAll('.projects-filter-single-button')].map(e => ({ text: e.textContent?.trim(), cls: e.className, rect: e.getBoundingClientRect().toJSON() })),
    projects: [...document.querySelectorAll('a[href*="/projects/"]')].map(a => ({ href: a.getAttribute('href'), text: a.textContent?.trim(), rect: a.getBoundingClientRect().toJSON() }))
  }));
  await intPage.evaluate(() => document.querySelector('#toggleTheme')?.click());
  await intPage.waitForTimeout(700);
  await intPage.screenshot({ path: path.join(outRef, 'hp-work-dark-1440.png') });

  await intPage.goto('https://www.handplayed.co/blog-page', { waitUntil: 'domcontentloaded', timeout: 45000 });
  await intPage.waitForTimeout(1800);
  out.blogInventory = await intPage.evaluate(() => ({
    allInternalLinks: [...new Set([...document.querySelectorAll('a[href^="/"]')].map(a => a.getAttribute('href')))]
  }));

  await intPage.goto('https://www.handplayed.co/get-an-offer', { waitUntil: 'domcontentloaded', timeout: 45000 });
  await intPage.waitForTimeout(1500);
  out.offerSteps = await intPage.evaluate(() => ({
    fields: [...document.querySelectorAll('form input, form select, form textarea, label, [class*="step"]')].map(el => ({
      tag: el.tagName, cls: el.className, id: el.id || undefined, name: el.getAttribute('name') || undefined, type: el.getAttribute('type') || undefined, placeholder: el.getAttribute('placeholder') || undefined, text: el.children.length === 0 ? el.textContent?.trim().slice(0, 80) : undefined
    }))
  }));
  await intCtx.close();

  fs.writeFileSync(path.join(outMeas, 'hp-deep-audit.json'), JSON.stringify(out, null, 2));
  console.log('Deep audit complete!');
} finally {
  await browser.close();
}
