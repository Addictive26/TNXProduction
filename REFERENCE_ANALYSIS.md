# Reference Analysis (`https://www.handplayed.co/`)

**Inspected Date:** 2026-12-17  
**Tools Used:** Chrome DevTools MCP (`chrome-devtools-mcp@1.16.0`), Playwright + Chrome (`channel: 'chrome'`), FFmpeg (`9.1`) frame extraction  
**Raw Captures Directory:** `research/reference/`, `research/recordings/`, `research/measurements/`

## 1. Site Overview & Brand Structure

- **Reference Brand:** `handplayed.` (`https://www.handplayed.co/home`), a creative production & film company operating out of Sofia, Bulgaria (`30 Hristo Belchev str., Sofia, Bulgaria`) and Amsterdam, Netherlands (`8 Emalaan str., Amsterdam, The Netherlands`), phone `+359 877 161 266`, email `hola@handplayed.co`.
- **Navigation Architecture:**
  - Persistent fixed `64px` top header bar (`62px` on `390x844` mobile): left wordmark (`128x22.2px` desktop, `140px` mobile), centered 2-line hamburger trigger (`54x54px` desktop, `46x46px` mobile; top line `28x2px` `translateY(-3px)`, bottom line `28x2px scaleX(0.7) translateY(3px)`), right theme switcher button (`44x44px` circular icon on internal routes; hidden opacity `0` on `/home`).
  - Fullscreen menu overlay: editorial serif routes (`Work /`, `Services /`, `About /`, `Blog /`), sibling hover dim (`opacity: 0.3`), desktop Featured Project video card (`576x288` with `Explore` cursor + `↑ Featured project`), contact & social columns (`Vimeo`, `Instagram`, `Facebook`, `Medium`), and curved ellipse reveal.
  - Note on `Get an offer`: Live DOM includes `.nav__button-wrapper` linking to `/get-an-offer` (configured `display: none` in current homepage CSS), plus direct access at `/get-an-offer` and footer/service links. We expose `/get-an-offer` directly and include the header/menu pill in a documented way matching live accessibility & interactive completeness.
- **Featured Homepage Sequence (100vh fullscreen carousel):**
  1. `01.` **EDF** — *Les Surprises* (`COMMERCIAL`, `/projects/edf-les-surprises`, Vimeo `1229513957`)
  2. `02.` **Finish Like a Bosch** (`COMMERCIAL`, `/projects/finish-and-bosch`, Vimeo `1102215837`)
  3. `03.` **Calgon** — *New Promise* (`COMMERCIAL`, `/projects/calgon-new-promise`, Vimeo `1234381643`)
  4. `04.` **Pufies** — *Soft Cuddles* (`COMMERCIAL`, `/projects/pufies-soft-cuddles`, Vimeo `1157546464`)
  5. `05.` **Vanish** — *Pit Stop* (`COMMERCIAL`, `/projects/vanish-pit-stop`, Vimeo `1176528446`)
  6. `06.` **Durex** (`COMMERCIAL`, `/projects/durex`, Vimeo `1110878598`)

## 2. Attached TNX Production Customization Brief (`tnxproduction.pdf`)

- Inspected all 25 pages of `tnxproduction.pdf` and extracted `Black svg/` and `White svg/` (`Nd filter`, `O Dial`, `Photo`, `Video`).
- Confirmed per user specification that the active build faithfully recreates `https://www.handplayed.co` first (defaulting `siteConfig` to the `handplayed` preset for exact 1:1 visual & motion verification) while providing a typed, drop-in `tnxproduction` preset in `src/data/siteConfig.ts` containing Mumbai contact info, TNX projects, team, folder-tab services option, and TNX SVG icons.

## 3. Feature & Verification Matrix

| Feature | Reference Behaviour | Implementation Approach | Status |
|---|---|---|---|
| Curved preloader / page transition wipe | `#262626` fullscreen overlay with centered wordmark + `Transition-end.svg` curved bottom edge lifting on entry (`900ms`) / covering on navigation (`1000ms`) | Centralized `TransitionProvider` + `PageTransitionOverlay` using GSAP + exact `2432x370` SVG curve path | VERIFIED |
| Fullscreen 6-project hero carousel | 100vh (`scrollH: 900`) fullscreen video backgrounds, top-left serif titles (`80px`), uppercase tracked `COMMERCIAL`, bottom 6-column progress bar (`5.7s ease-in-out`) | Custom GPU-accelerated carousel synchronized with `5000ms` dwell + `700ms` transition + touch swipe + keyboard arrows + pause on modal open | VERIFIED |
| Custom cursor follower (`Play` / `Explore` / `Drag`) | Fixed `10x10` translucent circle expanding to `60x60px` (`rgba(0,0,0,0.3)` + `backdrop-filter: blur(10px)`) with centered label or `Arrows.svg`; disabled on touch/mobile | `CustomCursor` driven by `pointermove` + `gsap.quickTo`, zero React state updates per frame, hidden on `(pointer: coarse)` / `<= 991px` | VERIFIED |
| Hero & Project video modal | Dimmed `#000000e6` overlay, top title + `Learn more` pill button (`/projects/...`) + `44x44` circular `#3f3f3f` close button, 16:9 player (`60%` desktop / `100%` mobile) | Top-level portal `VideoModal` (`Escape`, backdrop click, focus trap, `@vimeo/player` + local HD `<video>` playback engine) | VERIFIED |
| Fullscreen menu overlay | Top bar inverts to light background / dark wordmark / `X`; bottom-left `96px` stacked serif links (`Work /`, `Services /`, `About /`, `Blog /`) animating upward `1100ms easeOutExpo` (`80ms` stagger); top-right Featured video card (`576x288`); bottom-right contact & social links; locks smooth scroll | `FullscreenMenu` with GSAP timeline matching `easeOutExpo`, `140% -> 0`, `80ms` stagger, sibling opacity fade (`0.3`), Lenis lock, Escape key & focus restore | VERIFIED |
| Light / Dark theme toggle | Cookie-persisted `#content.light-mode` (`#f0f0f0` / `#242424`) vs `#content.dark-mode` (`#141414` / `#d3d3d3`), `44x44` rotating dial (`45deg` hover) | `ThemeProvider` + CSS custom properties + SVG dial rotating `45deg` over `0.8s cubic-bezier(.23,1,.32,1)` | VERIFIED |
| Smooth scrolling | Lenis (`duration: 1.2`, exponential easing `1 - 2^(-10t)`, `smoothTouch: false`), stopped on menu/modal open | `SmoothScrollProvider` syncing Lenis with `gsap.ticker` + `ScrollTrigger.update`, respecting `prefers-reduced-motion` | VERIFIED |
