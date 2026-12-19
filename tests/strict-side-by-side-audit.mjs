import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const REF_BASE = 'https://www.handplayed.co';
const LOC_BASE = 'http://127.0.0.1:3000';
const OUT_DIR = path.resolve(process.argv[2] || 'research/audit-before');

fs.mkdirSync(OUT_DIR, { recursive: true });

async function inspectDomMetrics(page, label) {
  return page.evaluate((lbl) => {
    const pick = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return {
        sel,
        tag: el.tagName,
        text: el.textContent?.replace(/\s+/g, ' ').trim().slice(0, 60) || '',
        rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right), bottom: Math.round(r.bottom) },
        font: s.fontFamily,
        fontSize: s.fontSize,
        fontWeight: s.fontWeight,
        lineHeight: s.lineHeight,
        letterSpacing: s.letterSpacing,
        color: s.color,
        bg: s.backgroundColor,
        padding: `${s.paddingTop} ${s.paddingRight} ${s.paddingBottom} ${s.paddingLeft}`,
        margin: `${s.marginTop} ${s.marginRight} ${s.marginBottom} ${s.marginLeft}`,
        borderRadius: s.borderRadius,
        border: s.border,
        opacity: s.opacity,
        position: s.position,
        display: s.display,
      };
    };

    const h1All = Array.from(document.querySelectorAll('h1')).map((el) => {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return {
        text: el.textContent?.trim(),
        visible: r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none',
        rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
        fontSize: s.fontSize,
        lineHeight: s.lineHeight,
        fontWeight: s.fontWeight,
        letterSpacing: s.letterSpacing,
        color: s.color,
      };
    });

    const visibleHeaderLinks = Array.from(
      document.querySelectorAll('header a, header button, .nav a, .nav button')
    )
      .filter((el) => {
        const s = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return s.display !== 'none' && s.visibility !== 'hidden' && parseFloat(s.opacity) > 0.05 && r.width > 0;
      })
      .map((el) => {
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        return {
          text: el.textContent?.replace(/\s+/g, ' ').trim() || el.getAttribute('aria-label') || el.className,
          rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
          color: s.color,
          bg: s.backgroundColor,
          fontSize: s.fontSize,
        };
      });

    return {
      label: lbl,
      url: location.href,
      viewport: `${window.innerWidth}x${window.innerHeight}`,
      scrollHeight: document.documentElement.scrollHeight,
      overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      header: pick('header, nav.nav, .nav'),
      visibleHeaderLinks,
      h1All,
      heroSlideH2: pick('.hero-slide-title, .swiper-slide-active h2, h2.heading-style-h1, h2'),
      body: pick('body'),
      cursor: pick('.cursor'),
    };
  }, label);
}

async function run() {
  const browser = await chromium.launch({ headless: true, channel: 'chrome' });
  const report = { capturedAt: new Date().toISOString(), pairs: {}, animations: {} };

  const ctxRef = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const ctxLoc = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const pRef = await ctxRef.newPage();
  const pLoc = await ctxLoc.newPage();

  // Dismiss cookie banner locally after check or check live cookie placement too
  const capturePair = async (key, route, viewport = { width: 1440, height: 900 }, interactiveFn) => {
    await pRef.setViewportSize(viewport);
    await pLoc.setViewportSize(viewport);

    await Promise.all([
      pRef.goto(`${REF_BASE}${route}`, { waitUntil: 'load', timeout: 45000 }),
      pLoc.goto(`${LOC_BASE}${route}`, { waitUntil: 'load', timeout: 30000 }),
    ]);

    await Promise.all([
      pRef.evaluate(() => document.fonts.ready),
      pLoc.evaluate(() => document.fonts.ready),
    ]);
    await Promise.all([pRef.waitForTimeout(1600), pLoc.waitForTimeout(1400)]);

    if (interactiveFn) {
      await interactiveFn(pRef, pLoc);
    }

    const [mRef, mLoc] = await Promise.all([
      inspectDomMetrics(pRef, `ref:${key}`),
      inspectDomMetrics(pLoc, `loc:${key}`),
    ]);

    await Promise.all([
      pRef.screenshot({ path: path.join(OUT_DIR, `ref-${key}.png`), fullPage: false }),
      pLoc.screenshot({ path: path.join(OUT_DIR, `loc-${key}.png`), fullPage: false }),
    ]);

    report.pairs[key] = { route, viewport: `${viewport.width}x${viewport.height}`, ref: mRef, loc: mLoc };
  };

  try {
    // 1. /home desktop idle & inspect exact home elements + bullet rects
    await capturePair('home-1440', '/home', { width: 1440, height: 900 });
    report.pairs['home-1440'].refHomeExtra = await pRef.evaluate(() => {
      const logo = document.querySelector('.nav-logo-link, a.nav__logo-wrapper');
      const trig = document.querySelector('.nav__menu--inner-wrapper, .nav__menu-trigger');
      const slideHeading = document.querySelector('.swiper-slide-active .hero__slide-heading, .swiper-slide-active h2, .home__slider-heading');
      const cat = document.querySelector('.swiper-slide-active .hero__slide-category, .swiper-slide-active .text-size-small, [class*="category"]');
      const learn = document.querySelector('.swiper-slide-active .button__outer-wrap, .swiper-slide-active a[href*="/projects/"]');
      const bullets = Array.from(document.querySelectorAll('.swiper-bullet'));
      const pag = document.querySelector('.swiper-pagination, .home__slider-bullets');
      const pickBox = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        return {
          cls: el.className,
          txt: el.textContent?.replace(/\s+/g, ' ').trim().slice(0, 60),
          rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right), bottom: Math.round(r.bottom) },
          fontSize: s.fontSize,
          lineHeight: s.lineHeight,
          letterSpacing: s.letterSpacing,
          color: s.color,
          bg: s.backgroundColor,
          padding: `${s.paddingTop} ${s.paddingRight} ${s.paddingBottom} ${s.paddingLeft}`,
          border: s.border,
          borderRadius: s.borderRadius,
        };
      };
      return {
        logo: pickBox(logo),
        trig: pickBox(trig),
        slideHeading: pickBox(slideHeading),
        cat: pickBox(cat),
        learn: pickBox(learn),
        pag: pickBox(pag),
        bulletCount: bullets.length,
        firstBullet: pickBox(bullets[0]),
      };
    });
    report.pairs['home-1440'].locHomeExtra = await pLoc.evaluate(() => {
      const logo = document.querySelector('header a[href="/home"]');
      const trig = document.querySelector('[data-testid="menu-toggle"]');
      const slideHeading = document.querySelector('[data-testid="hero-slide-0"] h2');
      const cat = document.querySelector('[data-testid="hero-slide-0"] .hero-category');
      const learn = document.querySelector('[data-testid="hero-slide-0"] a[href*="/projects/"]');
      const bullets = Array.from(document.querySelectorAll('[data-testid^="hero-bullet-"]'));
      const pag = document.querySelector('nav[aria-label="Featured projects pagination"]');
      const pickBox = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        return {
          cls: el.className,
          txt: el.textContent?.replace(/\s+/g, ' ').trim().slice(0, 60),
          rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right), bottom: Math.round(r.bottom) },
          fontSize: s.fontSize,
          lineHeight: s.lineHeight,
          letterSpacing: s.letterSpacing,
          color: s.color,
          bg: s.backgroundColor,
          padding: `${s.paddingTop} ${s.paddingRight} ${s.paddingBottom} ${s.paddingLeft}`,
          border: s.border,
          borderRadius: s.borderRadius,
        };
      };
      return {
        logo: pickBox(logo),
        trig: pickBox(trig),
        slideHeading: pickBox(slideHeading),
        cat: pickBox(cat),
        learn: pickBox(learn),
        pag: pickBox(pag),
        bulletCount: bullets.length,
        firstBullet: pickBox(bullets[0]),
      };
    });

    // 2. Menu open desktop (1440x900) + hover sibling dim + frame-by-frame timing
    const openMenuCompare = async () => {
      const sampleMenu = async (p, triggerSel, linkSel) => {
        const start = performance.now();
        await p.locator(triggerSel).first().click();
        const frames = [];
        for (const t of [0, 50, 100, 200, 300, 500, 750, 1000, 1500]) {
          const dt = t - (performance.now() - start);
          if (dt > 0) await p.waitForTimeout(dt);
          frames.push({
            t,
            actual: Math.round(performance.now() - start),
            links: await p.evaluate((sel) => {
              return Array.from(document.querySelectorAll(sel)).slice(0, 5).map((el) => {
                const s = getComputedStyle(el);
                const r = el.getBoundingClientRect();
                return {
                  txt: el.textContent?.trim(),
                  op: Number(parseFloat(s.opacity).toFixed(3)),
                  tr: s.transform,
                  y: Math.round(r.y),
                  fs: s.fontSize,
                };
              });
            }, linkSel),
          });
        }
        return frames;
      };

      const [refMenuFrames, locMenuFrames] = await Promise.all([
        sampleMenu(pRef, '.nav__menu--inner-wrapper', '.nav_links-text'),
        sampleMenu(pLoc, '[data-testid="menu-toggle"]', '[data-testid="fullscreen-menu"] nav ul li a'),
      ]);
      report.animations.menuOpen = { ref: refMenuFrames, loc: locMenuFrames };
    };
    await openMenuCompare();
    await Promise.all([
      pRef.screenshot({ path: path.join(OUT_DIR, 'ref-menu-1440.png') }),
      pLoc.screenshot({ path: path.join(OUT_DIR, 'loc-menu-1440.png') }),
    ]);

    // Extract detailed desktop menu layout comparison
    report.pairs['menu-1440'] = {
      ref: await pRef.evaluate(() => {
        const links = Array.from(document.querySelectorAll('.nav_links-text, .nav_main-single-link'));
        const featured = document.querySelector('.nav__latest-project-wrapper, .latest-project');
        const contact = document.querySelector('.nav__contact-wrapper');
        const closeBtn = document.querySelector('.nav__menu--inner-wrapper');
        const box = (el) => el ? { txt: el.textContent?.replace(/\s+/g, ' ').trim().slice(0, 50), rect: el.getBoundingClientRect(), fs: getComputedStyle(el).fontSize } : null;
        return {
          links: links.slice(0, 6).map(box),
          featured: box(featured),
          contact: box(contact),
          trigger: box(closeBtn),
        };
      }),
      loc: await pLoc.evaluate(() => {
        const links = Array.from(document.querySelectorAll('[data-testid="fullscreen-menu"] nav ul li a'));
        const featured = document.querySelector('[data-testid="fullscreen-menu"] aside');
        const contact = document.querySelector('[data-testid="fullscreen-menu"] nav > div');
        const closeBtn = document.querySelector('[data-testid="menu-toggle"]');
        const box = (el) => el ? { txt: el.textContent?.replace(/\s+/g, ' ').trim().slice(0, 50), rect: el.getBoundingClientRect(), fs: getComputedStyle(el).fontSize } : null;
        return {
          links: links.map(box),
          featured: box(featured),
          contact: box(contact),
          trigger: box(closeBtn),
        };
      }),
    };

    // 3. /home mobile (390x844) + mobile menu
    await capturePair('home-390', '/home', { width: 390, height: 844 });
    await Promise.all([
      pRef.locator('.nav__menu--inner-wrapper').first().click(),
      pLoc.getByTestId('menu-toggle').click(),
    ]);
    await Promise.all([pRef.waitForTimeout(1600), pLoc.waitForTimeout(1400)]);
    await Promise.all([
      pRef.screenshot({ path: path.join(OUT_DIR, 'ref-menu-390.png') }),
      pLoc.screenshot({ path: path.join(OUT_DIR, 'loc-menu-390.png') }),
    ]);

    // 4. /work (1440x900) + bottom filter bar + footer capture
    await capturePair('work-1440', '/work', { width: 1440, height: 900 });
    report.pairs['work-1440'].extra = await Promise.all([
      pRef.evaluate(() => {
        const cards = Array.from(document.querySelectorAll('.projects__item-wrapper, .projects__list .w-dyn-item'));
        const filter = document.querySelector('.projects__filters-wrap');
        const pick = (el) => el ? { rect: el.getBoundingClientRect(), bg: getComputedStyle(el).backgroundColor, br: getComputedStyle(el).borderRadius } : null;
        return { count: cards.length, firstCard: pick(cards[0]), secondCard: pick(cards[1]), filter: pick(filter) };
      }),
      pLoc.evaluate(() => {
        const cards = Array.from(document.querySelectorAll('[data-testid="work-grid"] > a'));
        const filter = document.querySelector('[role="tablist"]');
        const pick = (el) => el ? { rect: el.getBoundingClientRect(), bg: getComputedStyle(el).backgroundColor, br: getComputedStyle(el).borderRadius } : null;
        return { count: cards.length, firstCard: pick(cards[0]), secondCard: pick(cards[1]), filter: pick(filter) };
      }),
    ]);

    // Scroll to bottom footer on /work simultaneously
    await Promise.all([
      pRef.evaluate(() => window.scrollTo(0, document.body.scrollHeight)),
      pLoc.evaluate(() => window.scrollTo(0, document.body.scrollHeight)),
    ]);
    await Promise.all([pRef.waitForTimeout(600), pLoc.waitForTimeout(600)]);
    await Promise.all([
      pRef.screenshot({ path: path.join(OUT_DIR, 'ref-footer-1440.png') }),
      pLoc.screenshot({ path: path.join(OUT_DIR, 'loc-footer-1440.png') }),
    ]);

    // 5. /our-services (1440x900)
    await capturePair('services-1440', '/our-services', { width: 1440, height: 900 });

    // 6. /about (1440x900) + scrolled crew & awards
    await capturePair('about-1440', '/about', { width: 1440, height: 900 });
    await Promise.all([
      pRef.evaluate(() => window.scrollTo(0, 1450)),
      pLoc.evaluate(() => window.scrollTo(0, 1450)),
    ]);
    await Promise.all([pRef.waitForTimeout(500), pLoc.waitForTimeout(500)]);
    await Promise.all([
      pRef.screenshot({ path: path.join(OUT_DIR, 'ref-about-mid-1440.png') }),
      pLoc.screenshot({ path: path.join(OUT_DIR, 'loc-about-mid-1440.png') }),
    ]);

    // 7. /blog-page (1440x900)
    await capturePair('blog-1440', '/blog-page', { width: 1440, height: 900 });

    // 8. /projects/edf-les-surprises (1440x900)
    await capturePair('project-edf-1440', '/projects/edf-les-surprises', { width: 1440, height: 900 });

    // 9. /get-an-offer (1440x900)
    await capturePair('offer-1440', '/get-an-offer', { width: 1440, height: 900 });

    fs.writeFileSync(path.join(OUT_DIR, 'side-by-side-report.json'), JSON.stringify(report, null, 2));
    console.log('AUDIT_CAPTURE_COMPLETE', Object.keys(report.pairs));
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
