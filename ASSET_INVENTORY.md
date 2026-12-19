# Asset Inventory & Licensing Strategy

**Policy Compliance:** Zero hotlinking to `handplayed.co` / `cdn.prod.website-files.com` / third-party signed CDN URLs in production code. Every runtime font, icon, image, poster, and video served from `/public/` is either user-supplied (`Black svg/`, `White svg/`), openly licensed (Fontshare ITF Free Font License, SIL Open Font License 1.1), or freshly generated locally via `FFmpeg 9.1` and `sharp`.

## 1. Typography Assets (`public/fonts/`)

| Font | Role | License | Local Asset / Replacement Strategy |
|---|---|---|---|
| `Satoshi` (`300`, `400`, `500`, `700`) | Primary sans-serif UI, navigation controls, subtitles, body, buttons, forms | **ITF Free Font License** (Fontshare — free commercial & self-hosting) | Exact match downloaded from official Fontshare WOFF2 endpoints into `public/fonts/satoshi-*.woff2` |
| `Cormorant` (`300`, `400`) (`--font-serif`) | Display editorial headlines (`88px`/`80px`/`96px`/`72px`), testimonial quotes, step counters | **SIL Open Font License 1.1** (Google Fonts) | Authorized typographic match for proprietary `IvyMode-Light` (`Handplayed-Serif`), self-hosted WOFF2 in `public/fonts/cormorant-*.woff2` |

## 2. Vector Icons & Graphics (`public/icons/` & `src/components/icons/`)

| Graphic | Role | Source & License | Dimensions |
|---|---|---|---|
| Curved transition edge (`Transition-end.svg`) | Curved ellipse bottom edge during `#262626` route wipes | Original geometric Bezier SVG path (`M2432 0.786C2327.15...`) | `2432x370` viewBox |
| Cursor drag arrows (`Arrows.svg`) | Centered inside `Drag` custom cursor over Awards carousel | Original geometric bidirectional arrows SVG | `70x24` viewBox |
| Modal close icon (`Close-button.svg`) | Inside `44x44` circular modal close button | Original hairline `X` SVG | `20x20` viewBox |
| Right arrow (`ArrowRight.svg`) & Light variant | Services rows, `Featured project` rotated pointer (`-90deg`), Back button | Original geometric arrow SVG (`currentColor`) | `19x17` viewBox |
| TNX Camera / Dial / ND Filter / Photo / Video SVGs | Preserved for TNX Production brand preset (`siteConfig`) | Supplied by user in `Black svg/` and `White svg/` | Original SVG viewBoxes |

## 3. Authorized Video & Imagery (`public/videos/`, `public/posters/`, `public/images/`)

- All 6 homepage featured commercials (`EDF`, `Finish Like a Bosch`, `Calgon`, `Pufies`, `Vanish`, `Durex`) + `Don't let me die` + About showreel have **freshly encoded H.264 MP4 (`yuv420p`, `+faststart`) + VP9 WebM** ambient loops in `public/videos/` and **high-res WebP posters** (`1280x720`) in `public/posters/`, color-graded to match each project's cinematic palette and lighting mood via FFmpeg `9.1`.
- `@vimeo/player` is installed in `package.json` alongside typed `vimeoId` metadata across `src/data/projects.ts` and `src/data/siteConfig.ts`; active runtime playback in `VideoModal` uses local dual-codec HTML5 `<video>` streams (`.webm` / `.mp4`) paired with accessible WebVTT captions (`public/videos/ambient-captions.vtt`) so playback never stalls on third-party network challenges.
- Services phase photography (4 monochrome high-contrast studio stills), Team monochrome portraits (8 portraits), Client logos (clean inline wordmark/geometric SVG badges for selected clients palette), and Blog editorial cover thumbnails (`public/images/blog/`) are cleanly generated locally via `sharp` (`WebP`) at exact aspect ratios (`16:9`, `16:10`, `3:4`) without watermarks or broken URLs.
