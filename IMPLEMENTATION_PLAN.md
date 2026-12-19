# Implementation Plan

## Architecture Overview (`d:\TNXProduction`)

- **Framework:** Next.js 16 (App Router) + React 19 + TypeScript (strict) + SCSS (`tokens`, `typography`, `globals`, `responsive`, CSS Modules where component-scoped).
- **Motion Stack:** `gsap` (`3.15.x`) + `@gsap/react` (`useGSAP`) + `ScrollTrigger` + `SplitText` + `lenis` (`1.3.x` synchronized to `gsap.ticker`) + `@vimeo/player` SDK.
- **Root Exclusion Discipline:** Existing workspace verification artifacts (`Antigravity-Environment-Verification/`, `Antigravity-Maintenance-Scripts/`, `Black svg/`, `White svg/`, `research/`, and prior environment audit `.md` reports) remain isolated and ignored by TypeScript compilation (`tsconfig.json` `exclude`).

## Modular File Structure

- `src/app/` — App Router layouts & all routes (`/`, `/home`, `/work`, `/projects/[slug]`, `/our-services`, `/about`, `/blog-page`, `/blog/[slug]`, `/get-an-offer`, `not-found.tsx`, `sitemap.ts`, `robots.ts`).
- `src/data/` — Strongly typed centralized configuration (`siteConfig.ts` with default `handplayed` preset + optional `tnxproduction` preset), projects, services, about (team, clients, testimonials, awards), and blog articles/case studies.
- `src/styles/` — Centralized design tokens (`_tokens.scss`), fonts/type scale (`_typography.scss`), global surfaces/cursor/transitions (`globals.scss`), and breakpoint rules (`_responsive.scss`).
- `src/animations/` — Centralized motion config (`timings.ts`), route transition helpers (`transitions/`), cursor follower (`cursor/`), hero/menu/scroll choreography (`hero/`, `navigation/`, `scroll/`).
- `src/components/` — `navigation/` (Header, FullscreenMenu), `transitions/` (TransitionOverlay + Provider), `hero/` (HeroCarousel + ProgressBar), `cursor/` (CustomCursor), `media/` (VideoModal with `@vimeo/player` + HD HTML5 fallback + `LazyVideo`), `projects/` (WorkGrid, CategoryFilterPill, ProjectCard), `buttons/` (RollingPillButton), `services/` (ServicesShowcase), `about/` (ShowreelHero, ClientsGrid, TestimonialsSlider, CrewGrid, AwardsCarousel), `blog/` (BlogFeed, ArticleLayout), `forms/` (OfferWizard), `footer/` (SiteFooter, CookieBanner).
- `scripts/` — `generate-media.mjs` (local authorized fonts/posters/videos/images generator via FFmpeg 9.1 + sharp), visual comparison, motion frame-by-frame comparison, and responsive sweep scripts.
- `tests/` — Playwright E2E (`e2e.spec.ts`), visual regression (`visual-compare.mjs` with `pixelmatch`), animation timing comparisons (`motion-compare.mjs`), responsive sweep (`responsive-matrix.mjs`), stress tests, and `@axe-core/playwright` WCAG 2.2 AA (`stress-a11y-perf.mjs`).

## Execution Phase Status

| Phase | Scope | Status |
|---|---|---|
| Phases 01–05 | Reference inspection, recordings, design tokens, animations, asset inventory | `VERIFIED` |
| Phases 06–15 | Architecture, layout, self-hosted typography, media engine, hero, menu, footer, cursor, transitions, all internal & mobile routes | `IMPLEMENTED` |
| Phases 16–20 | Final TypeScript check, Next.js build (`30/30`), visual/motion/responsive/stress/a11y/Lighthouse verification | `TESTED` |
