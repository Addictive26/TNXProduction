# Visual Comparison Report (Before vs After Strict Audit)

**Comparison Date:** 2026-12-17  
**Tooling:** `node tests/strict-side-by-side-audit.mjs` (`https://www.handplayed.co` vs `http://127.0.0.1:3000` simultaneously) + `node tests/visual-compare.mjs` (`pixelmatch` + `pngjs`)  
**Evidence Folders:** `research/audit-before/`, `research/audit-after/`, [visual-report.json](file:///d:/TNXProduction/research/comparisons/visual-report.json)

## 10 Major Discrepancies Found & Fixed via Side-by-Side Live Audit

| Route / Element | Discrepancy Before Audit (`audit-before/`) | Correction Implemented (`audit-after/`) | Measurable Result |
|---|---|---|---|
| **Header Chrome (`Header.tsx`)** | Showed an unverified top-right `"Get an offer"` pill across routes; `menuButton` kept centered `54x54` at `390px` (`headerHeight: 64px`) and grey circle backdrop on `X`. | Removed unverified header pill; matched mobile `<=767px` height (`62px`), right-aligned `46x46` hamburger/cross (`1px` line), and asymmetric desktop bars (`100%` / `70%`). | Header height **`64px` desktop / `62px` mobile** (`0px` delta vs ref); internal light/dark header diff improved `1.87% -> 1.41%` (light) & `1.88% -> 1.30%` (dark). |
| **`/home` Hero (`HeroCarousel.tsx`)** | Title/category anchored bottom-left with `COMMERCIAL` above title, bullet labels below progress tracks, and floating `"Learn more"` / mobile pills absent from live `/home`. | Anchored Title above `COMMERCIAL` at top-left, placed bullet labels **above** linear progress bars, removed unverified floating pills (`Learn more` lives inside `VideoModal`). | Matches `ref-home-1440.png` & `ref-home-390.png` reading order and mobile bottom `2px` underline pagination. |
| **Fullscreen Menu (`FullscreenMenu.tsx`)** | 5 links anchored top-left at `74.88px` with `Get an offer`, bottom-left contact row, and `"FEATURED"` label above right card. | Bottom-left 4 giant **`95.904px`** links (`Work /`, `Services /`, `About /`, `Blog /` matching ref `96px`), top-right `2:1 EDF` card + `↑ Featured project` below, bottom-right contact & socials. | Menu `fontSize` **`95.904px` vs `96px`** (`0.096px`); `menu-390` pixel diff improved **`2.54% -> 2.12%`**. |
| **`/work` Showcase (`WorkShowcase.tsx`)** | Left-aligned heading (`y=112`), `16:10` cards showing category/subtitle at rest. | Centered `88px` heading (`padding-top: 234px`), **`2:1`** cinemascope cards displaying white `28.8px` Satoshi title at rest + hover metadata reveal (`0.4s`). | Full viewport pixel diff dropped **`50.85% -> 24.82%` (light)** and **`37.27% -> 23.17%` (dark)**. |
| **`SiteFooter.tsx`** | 4-column card/pill footer with bordered `SUPERCLUSTER` / `iQ MEMBER` pills and top `"Get an offer"` CTA. | Asymmetric 3-column hairline divider layout (`Have an idea? Drop us a line.` underlined + Inquiries \| Pages \| Social) + bottom split partner wordmarks. | Structural match to `ref-footer-1440.png`. |
| **`/our-services`** | External heading above split panel and embedded list/thumbnail inside right pane. | Full-viewport 50/50 split of `24px`-rounded cards (`What we offer` + intro + 4 sans rows left; full-height B&W still right opening detail drawer on click). | Pixel diff improved **`33.90% -> 19.55%`**. |
| **`/about`** | Heading above small showreel strip and boxed left-aligned testimonials. | Full-bleed `calc(100vh - 88px)` `24px` showreel with **centered** white `<h1>` + `View Showreel` pill; transparent surface centered serif testimonials (`48px` Cormorant). | Full viewport pixel diff improved **`39.96% -> 11.78%`**. |
| **`/blog-page`** | 3 separate bordered pill buttons; blog card excerpts inflating height. | Unified gliding pill capsule toggle (`All \| Case studies \| Blog`) + pure white rounded cards with padded image on top, title, and single bottom `category \| date` row. | Matches `ref-blog-1440.png` (`64.8px` H1, `28.8px` card titles). |
| **`/projects/[slug]`** | Bottom-left title + `"Watch film"` pill button over hero; left/right credits split. | Centered Title / Subtitle / Category inside `70vh` banner + 3-column top `CLIENT \| DIRECTOR \| ABOUT` overview strip + `2:1` Keep exploring cards. | Matches `ref-project-edf-1440.png` (`headerDiffPercent: 1.41%`). |
| **`/get-an-offer`** | Format selection first inside single grey box. | Top full-width `"Prefer to talk to us"` bar, 2-column split with left `"Let's make something, you and us"` + bottom **`1 / 3`** serif counter and right `100px`-pill inputs (`About you` -> `Project` -> `Details`). | Full viewport pixel diff improved **`3.73% -> 2.97%`**. |

## Post-Fix Visual Metrics (`research/comparisons/visual-report.json`)

| State | Viewport | Header Height | `h1` Spec | Header Diff | Full Frame Diff | Status |
|---|---|---:|---|---|---|---|
| `home-1440` | `1440x900` | `64px` | `Cormorant`, `88px`, `300` | `47.43%` (transparent over distinct media) | `55.58%` (local FFmpeg video vs commercial footage) | `TESTED` |
| `home-390` | `390x844` | `62px` | `Cormorant`, `54px`, `300` (`56px` H2) | `87.10%` | `56.39%` | `TESTED` |
| `menu-390` | `390x844` | `62px` | `Cormorant`, `48px` links | `6.45%` | `2.12%` | `TESTED` |
| `work-1440` | `1440x900` | `64px` | `Cormorant`, `88px`, `300` | `1.41%` | `24.82%` | `TESTED` |
| `work-dark-1440` | `1440x900` | `64px` | `Cormorant`, `88px`, `300` | `1.30%` | `23.17%` | `TESTED` |
| `services-1440` | `1440x900` | `64px` | `Cormorant`, `88px`, `300` | `1.41%` | `19.55%` | `TESTED` |
| `about-1440` | `1440x900` | `64px` | `Cormorant`, `88px`, `300` | `1.41%` | `11.78%` | `TESTED` |
| `blog-1440` | `1440x900` | `64px` | `Cormorant`, `64.8px`, `300` | `1.41%` | `33.88%` | `TESTED` |
| `offer-1440` | `1440x900` | `64px` | `Cormorant`, `69.12px`, `300` | `2.83%` | `2.97%` | `TESTED` |
| `project-edf-1440` | `1440x900` | `64px` | `Cormorant`, `88px`, `300` | `1.41%` | `48.12%` | `TESTED` |
