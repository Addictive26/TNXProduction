# Responsive Audit

**Audit Date:** 2026-12-17  
**Tooling:** `node tests/responsive-matrix.mjs` (`playwright` Google Chrome channel) + Chrome DevTools MCP mobile emulation  
**Status:** `TESTED` (`112 / 112` checks passed, `0` horizontal overflow failures)

## Viewport Matrix Coverage

All 15 required Section 19 viewports plus mobile landscape (`844 x 390`) were tested across `/home`, `/work`, `/our-services`, `/about`, `/blog-page`, `/get-an-offer`, and `/projects/edf-les-surprises`.

| Viewport | Profile | Routes Checked | `scrollWidth <= clientWidth` | Header Height | Status |
|---|---|---:|---|---:|---|
| `320 x 568` | SE portrait | 7 | Passed (all 7 routes `320px`) | `64px` | `TESTED` |
| `360 x 800` | Android compact | 7 | Passed (all 7 routes `360px`) | `64px` | `TESTED` |
| `375 x 812` | iPhone mini | 7 | Passed (all 7 routes `375px`) | `64px` | `TESTED` |
| `390 x 844` | iPhone standard | 7 | Passed (all 7 routes `390px`) | `64px` | `TESTED` |
| `414 x 896` | iPhone Plus | 7 | Passed (all 7 routes `414px`) | `64px` | `TESTED` |
| `430 x 932` | iPhone Pro Max | 7 | Passed (all 7 routes `430px`) | `64px` | `TESTED` |
| `768 x 1024` | Tablet portrait | 7 | Passed (all 7 routes `768px`) | `64px` | `TESTED` |
| `820 x 1180` | Tablet air portrait | 7 | Passed (all 7 routes `820px`) | `64px` | `TESTED` |
| `1024 x 768` | Tablet landscape | 7 | Passed (all 7 routes `1024px`) | `64px` | `TESTED` |
| `1280 x 800` | Laptop 13" | 7 | Passed (all 7 routes `1280px`) | `64px` | `TESTED` |
| `1366 x 768` | Laptop HD | 7 | Passed (all 7 routes `1366px`) | `64px` | `TESTED` |
| `1440 x 900` | Desktop baseline | 7 | Passed (all 7 routes `1440px`) | `64px` | `TESTED` |
| `1536 x 864` | Desktop scaled | 7 | Passed (all 7 routes `1536px`) | `64px` | `TESTED` |
| `1920 x 1080` | Desktop FHD (3-col `/work`) | 7 | Passed (all 7 routes `1920px`) | `64px` | `TESTED` |
| `2560 x 1440` | Desktop QHD | 7 | Passed (all 7 routes `2560px`) | `64px` | `TESTED` |
| `844 x 390` | Mobile landscape | 7 | Passed (all 7 routes `844px`) | `64px` | `TESTED` |

## Responsive Adjustments & Fixes Verified

1. **Hero Pagination (`<= 767px`):** Hides `.bulletLabel` text labels on mobile and displays 6 equal hairline bar segments near bottom (`100dvh`), switching H2 titles from `80px` desktop to `56px / 61.6px` and providing stacked `Play reel` + `Learn more` pill buttons.
2. **Fullscreen Menu (`<= 767px`):** Collapses to single-column list (`48px` Cormorant links), keeps header trigger + close cross interactive, and hides right Featured card and desktop social block.
3. **Services Split -> Accordion (`<= 991px`):** Converts desktop split stage into accessible vertically stacked accordion panels.
4. **Overflow Resolution (`320 x 568 /about`):** Initial audit detected a `15px` overflow caused by non-wrapping `.testimonialTop` dots next to wide letter-spaced `"Testimonials"`. Adding `flex-wrap: wrap` resolved it cleanly (`scrollWidth: 320 === clientWidth: 320`).
5. **Custom Cursor Guard:** Disabled via `@media screen and (max-width: 991px), (pointer: coarse)` so touch devices never display pointer followers.

Raw dataset: [responsive-report.json](file:///d:/TNXProduction/research/comparisons/responsive-report.json).
