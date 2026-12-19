# Creative Film & Production Portfolio Platform (`handplayed.` & `tnxproduction.` Preset)

Next.js 16 (App Router) + React 19 + TypeScript + SCSS + GSAP + Lenis recreation of `https://www.handplayed.co/home` and its public routes, built with centralized brand preset switching (`handplayed` default and `tnxproduction` preset via `?preset=tnxproduction` or `NEXT_PUBLIC_SITE_PRESET=tnxproduction`).

## Implemented Pages

- `/` & `/home` — Full-viewport 6-project hero carousel (`EDF — Les Surprises`, `Finish Like a Bosch`, `Calgon — New Promise`, `Pufies — Soft Cuddles`, `Vanish — Pit Stop`, `Durex`) with `5.7s` synchronized progress bars, adjacent video preloading, Play cursor lightbox, keyboard arrows, and touch swipe.
- `/work` — Responsive portfolio grid (`2` cols desktop, `3` cols `>= 1920px`, `1` col mobile) with hover video playback, fixed bottom frosted pill filter with sliding indicator, and persistent Light/Dark mode.
- `/projects/[slug]` — 10 statically generated commercial/film/social/music case study pages featuring `70vh` video banner, production metadata, expandable full cast/crew credits, and related project cards.
- `/our-services` — Interactive split panel (`Creative`, `Pre-production`, `Production`, `Post-production`) on desktop and collapsible accordions on mobile.
- `/about` — Showreel modal banner, 5x2 Selected Clients grid, draggable Testimonials strip, sticky Crew portrait grid with expandable bios, studio summary, and Awards carousel with detail modal.
- `/blog-page` & `/blog/[slug]` — Sticky filterable editorial listing (`All | Case studies | Blog`) and 8 statically generated case study / article reader pages including GDPR notice.
- `/get-an-offer` — 3-step interactive production brief wizard (`1/3`, `2/3`, `3/3`) with client-side validation and safe local summary confirmation.
- `404` (`not-found.tsx`), `sitemap.xml`, `robots.txt`, `icon.svg`.

## Prerequisites (Windows / PowerShell)

- **Node.js `v20+`** (verified on `v26.15.0` under `%LOCALAPPDATA%\Programs\nodejs`)
- **npm** (verified on `v11.21.3`)
- **Google Chrome** (for Playwright `chrome` channel & Chrome DevTools MCP verification)
- **FFmpeg** (only if regenerating local video/poster assets via `npm run generate:assets`)

## Installation

```powershell
$env:PATH = "$env:LOCALAPPDATA\Programs\nodejs;$env:PATH"
npm install
```

## Development

```powershell
$env:PATH = "$env:LOCALAPPDATA\Programs\nodejs;$env:PATH"
npm run dev
# Opens http://127.0.0.1:3000 (append ?preset=tnxproduction to preview TNX preset)
```

## Production Build & Start

```powershell
$env:PATH = "$env:LOCALAPPDATA\Programs\nodejs;$env:PATH"
npm run typecheck
npm run build
npm run start
```

## Verification Scripts

```powershell
$env:PATH = "$env:LOCALAPPDATA\Programs\nodejs;$env:PATH"
npm run test:e2e
node tests/responsive-matrix.mjs
node tests/stress-a11y-perf.mjs
node tests/visual-compare.mjs
node tests/motion-compare.mjs
```

## Documentation Index

- [REFERENCE_ANALYSIS.md](file:///d:/TNXProduction/REFERENCE_ANALYSIS.md)
- [DESIGN_SYSTEM.md](file:///d:/TNXProduction/DESIGN_SYSTEM.md)
- [ANIMATION_INVENTORY.md](file:///d:/TNXProduction/ANIMATION_INVENTORY.md)
- [PAGE_INVENTORY.md](file:///d:/TNXProduction/PAGE_INVENTORY.md)
- [ASSET_INVENTORY.md](file:///d:/TNXProduction/ASSET_INVENTORY.md)
- [IMPLEMENTATION_PLAN.md](file:///d:/TNXProduction/IMPLEMENTATION_PLAN.md)
- [RESPONSIVE_AUDIT.md](file:///d:/TNXProduction/RESPONSIVE_AUDIT.md)
- [VISUAL_COMPARISON.md](file:///d:/TNXProduction/VISUAL_COMPARISON.md)
- [ANIMATION_COMPARISON.md](file:///d:/TNXProduction/ANIMATION_COMPARISON.md)
- [PERFORMANCE_REPORT.md](file:///d:/TNXProduction/PERFORMANCE_REPORT.md)
- [TEST_REPORT.md](file:///d:/TNXProduction/TEST_REPORT.md)
- [KNOWN_DIFFERENCES.md](file:///d:/TNXProduction/KNOWN_DIFFERENCES.md)
