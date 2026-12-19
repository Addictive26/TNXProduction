# Design System Specification (Measured from `https://www.handplayed.co/`)

**Source Evidence:** Extracted from `research/measurements/handplayed-webflow.css`, `webflow-key-rules.css`, and computed style probes (`hp-home-dom.json`, `hp-deep-audit.json`, `hp-internal-pages.json`).

## 1. Colour Tokens

| Token | Light Mode Value | Dark Mode Value | Measured Source |
|---|---|---|---|
| `--color-black-deep` | `#242424` | `#242424` | `:root { --black-deep: #242424 }` |
| `--color-black` | `#141414` | `#f0f0f0` | `:root { --black: #141414 }` / `#content.dark-mode` |
| `--color-white-smoke` | `#f0f0f0` | `#141414` | `:root { --white-smoke: #f0f0f0 }` |
| `--color-white` | `#ffffff` | `#282828` | `:root { --white: white }` |
| `--color-white-underlay` | `#e8e8ea` | `#282828` | `:root { --white-underlay: #e8e8ea }` |
| `--color-body-black` | `#454545` | `#d3d3d3` | `:root { --body-black: #454545 }` |
| `--color-text-muted` | `#a4a4a4` | `#a4a4a4` | `:root { --white-body: #a4a4a4 }` |
| `--color-border` | `rgba(36, 36, 36, 0.2)` | `#343434` | `.nav__border-static`, `.footer__*` borders |
| `--color-transition-bg` | `#262626` | `#262626` | `body, html, .transition` (`rgb(38, 38, 38)`) |
| `--color-cursor-bg` | `rgba(0, 0, 0, 0.3)` | `rgba(0, 0, 0, 0.3)` | `.cursor` + `backdrop-filter: blur(10px)` |
| `--color-modal-backdrop` | `rgba(0, 0, 0, 0.9)` | `rgba(0, 0, 0, 0.9)` | `.cms-video-modal` |

## 2. Typography Tokens

- **Display Serif (`--font-serif`):** `Handplayed-Serif` (mapped locally to SIL OFL `Cormorant`, weights `300`, `400`, matching vertical proportions, razor contrast, and tight leading `1.0–1.1`).
- **UI & Body Sans (`--font-sans`):** `Satoshi` (self-hosted Fontshare WOFF2 under ITF Free Font License, weights `300`, `400`, `500`, `700`).
- **Fluid Base Formula:**
  - `992px..1559px`: `font-size: 1.1111111111vw` (`16px` at `1440px`).
  - `>=1560px`: capped at `17.333333px` (`--container-max: 1560px`).
  - `<=991px`: clamped base `11.011px` (`.875em` mobile overrides).
- **Measured Type Scale:**
  - Preloader Headline (`home-hero-heading`): `88px` (`5.5em`), `line-height: 1.0`, weight `300`, `max-width: 18ch`.
  - Menu Display Links (`nav_links-text`): `96px` (`6em` at `1440px`), `8em` at `>=1920px`, `48px` at `<=767px`, `line-height: 1.0`, weight `300`.
  - Hero Slide Titles (`EDF`, `Les Surprises`): `80px` (`5em`), `line-height: 88px` (`1.1`), weight `300`; mobile `390x844`: `56px` / `61.6px`.
  - Hero Category Label (`COMMERCIAL`): `14.08px` (`0.88em`), uppercase, `letter-spacing: 0.5em`, weight `400`.
  - Internal Page H1 (`/work`, `/our-services`, `/about`, `/projects/[slug]`): `88px` (`5.5em`) desktop (`72px` tablet `<=991px`, `54px` mobile `<=767px`, `42px` on `<479px` project hero).
  - Quote / Blog Page H1 (`/blog-page`, `/get-an-offer`): `72px` (`4.5em`) desktop, `54px` mobile.
  - Card Title (`.project__item-heading`): `28.8px` (`1.8em`), `line-height: 1.3`, weight `400` (`24px` mobile).
  - Testimonial Copy (`.testimonial__text`): `48px` (`3em`), serif `300`, `line-height: 1.3` (`36px` mobile, `line-height: 1.1`).
  - Hero Slide Bottom Tab Label: `13.6px` (`0.85em`), active/hover `#f0f0f0`, idle `rgba(192, 192, 192, 0.6)`, hidden on `<=767px`.

## 3. Layout & Radii Tokens

- Header bar: fixed `64px` (`padding: 10px 16px`), mobile `62px` (`padding: 8px 16px`).
- Border radii: hero cards / nav preview / award cards / blog cards `16px`; services panel & blog hero image `24px`; circular icon buttons & pills `100px` / `100%`.
- Work grid: `2` columns (`1fr 1fr`, `1em` gap, height `24vw`) on `1440px`, scaling to `3` columns at `>=1920px` and `1` column (`height: 55vw`) on `<=767px`.
- Keep exploring grid: `2` columns desktop (`height: 20vw`), `1` column mobile (`height: 20em`).
