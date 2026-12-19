# Functional Test Report

**Isolated Test Project:** `d:\TNXProduction\Antigravity-Environment-Verification\`  
**Production Websites Modified:** None (`0` files touched outside `d:\TNXProduction\` and `~/.gemini/config/`)

## 1. Chrome DevTools MCP (`chrome-devtools-mcp@1.16.0`) — Direct Top-Level `call_mcp_tool` Verification

- **Tools Tested:** `new_page`, `take_snapshot`, `get_css_styles`, `take_screenshot`, `list_console_messages`, `list_network_requests`, `evaluate_script`, `click`, `resize_page`, `performance_start_trace`, `performance_analyze_insight`, `close_page`.
- **Results:** `new_page` opened isolated page `6`; `get_css_styles` verified `h1.hero-title` (`60px`, `clamp(2rem,5vw,3.75rem)`, resolved CSS vars); `list_console_messages` returned `<no console messages found>`; `list_network_requests` showed `8/8` requests `200`/`206`; `evaluate_script` confirmed `hasCanvas: true`, `videoReady: 4`, `heroOpacity: "1"`; `click` verified GSAP hero entrance reversal & replay; `resize_page` verified `overflowX: false` (`500px` desktop Chrome minimum width); `close_page` closed cleanly.
- **Performance Trace (`NAVIGATION_0`):** LCP `246 ms` (`H1.hero-title`), CLS `0.00`, TTFB `10 ms` (4.1%), Element render delay `236 ms` (95.9%).

## 2. Playwright MCP (`@playwright/mcp@0.0.87`) — Direct Top-Level `call_mcp_tool` Verification

- **Tools Tested:** `browser_navigate`, `browser_snapshot`, `browser_take_screenshot`, `browser_hover`, `browser_click`, `browser_press_key`, `browser_fill_form`, `browser_evaluate`, `browser_resize`, `browser_console_messages`, `browser_close`.
- **Results:** Modal opened via `browser_click` (`e26`) -> dismissed via `Escape` (`browser_press_key`) with `[active]` focus restored to `e26`; form filled via `browser_fill_form` and submitted with `role="status"` confirmation; scroll down (`1935 px` / `scrollHeight: 2852`) and back to `0`; mobile `390x844` resize reported `clientWidth: 375`, `scrollWidth: 375`, `overflowX: false`; `browser_console_messages` reported `0` errors and `0` warnings.

## 3. Standalone Build, Dependencies & Playwright Test Runner (`tests/verification.spec.ts`)

- **Build Repair Found & Fixed:** `npm run build` (`tsc --noEmit && vite build`) initially failed because `node_modules\.bin\tsc.cmd` was missing. Ran `npm rebuild typescript` cleanly, restoring `tsc.cmd` and `tsserver.cmd`; `npm run build` then succeeded in `430ms`.
- **Package Resolution (`scripts/verify-packages.mjs`):** All `23` checked package imports passed (`gsap@3.15.1`, `@gsap/react`, `lenis`, `three@187`, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`, `postprocessing`, `playwright`, `@playwright/test`, `pixelmatch`, `pngjs`, `sharp`, `lighthouse`, `axe-core@4.14.1`, `@axe-core/playwright`, `@vimeo/player`, `typescript@5.9.3`, `vite@8.4.4`, `react@19.3.1`, `react-dom@19.3.1`, `next@16.5.2`, `sass@1.109.0`).
- **E2E Runner (`npx playwright test --reporter=list`):** `2 passed (7.4s)` — GSAP entrance & reversal, ScrollTrigger, Three.js shader compilation + dispose/remount, modal focus restoration, video playback + offscreen IntersectionObserver pause, accessible form validation, hash history `goBack()`, `prefers-reduced-motion: reduce`, and `0` console errors.

## 4. Skill Functional Tests

- **Visual Regression (`run-fault-tests.mjs` + `visual-regression.mjs`):** Baseline saved at `1440x900` & `390x844` with `.webgl-stage` masked. Deliberate `--accent` swap (`#38bdf8` -> `#ef4444`) triggered `FAIL` (`exitCode: 1`, `8,379` diff px / `0.6465%` at `1440x900`, `8,297` diff px / `2.5207%` at `390x844`). Restored build passed (`exitCode: 0`, `261` px / `0.0201%` & `188` px / `0.0571%`, `styleDiffs: []`).
- **Browser Automation (`browser-verify.mjs`):** Captured desktop & mobile screenshots, `.webm` screen recording (`page@d07b215f966c8d4455f41cfc9f4a1feb.webm`), `0` console errors, `0` network errors, `mobileOverflow: false`.
- **Motion Design (`measure-motion.mjs`):** Fixed `t` anchor (`start = now` on first rAF) and settlement scan bug (which previously returned `observedDurationMs: -50` when capturing an unfinished `1400ms` timeline tail). Re-tested `.hero-title` over `2200ms` during GSAP reverse (`134` samples, `observedDurationMs: 1000`, `settled: true`, `opacity: 1 -> 0.05`, `transform: matrix(1, 0, 0, 1, 0, 28)`).
- **Responsive Design (`audit-responsive.mjs`):** Passed all **9/9** target resolutions (`320x568`, `375x812`, `390x844`, `430x932`, `768x1024`, `1024x768`, `1280x800`, `1440x900`, `1920x1080`) with `horizontalOverflowPx: 0`, `overflowingNodes: []`, `clippedNodes: []`.
- **Video Optimization (`optimize-video.ps1` + `ffprobe`):** Verified existing `public/media/hero-opt.mp4` (`h264`, `1280x720`, `yuv420p`, `1,365,496 B`) & `hero-opt.webm` (`vp9`, `1280x720`, `yuv420p`, `1,551,117 B`), plus fresh `optimize-video.ps1` pipeline run (`sample-raw.mp4` `1,701,308 B` -> `sample-raw-opt.mp4` `658,701 B` [`0.387x`], `sample-raw-opt.webm` `780,925 B` [`0.459x`], `sample-raw-poster.jpg` `59,057 B`, `SSIM All: 0.994638`).
- **Performance Engineering (`perf-audit.mjs`):** Lighthouse `13.9.0` scores: Performance `79`, Accessibility `100`, Best Practices `100`, SEO `92` (`fcpMs: 761`, `lcpMs: 761`, `tbtMs: 431`, `cls: 0`, `speedIndexMs: 1484`); runtime telemetry: `ttfbMs: 1.3`, `lcpMs: 272`, `cls: 0`, `2` long tasks, `53.4 FPS` (`avgFrameMs: 18.72`), `9.54 MB` JS heap.
- **Accessibility (`a11y-audit.mjs` + `run-fault-tests.mjs`):** Deliberate unlabeled button defect detected `button-name` (`exitCode: 1`, `violationCount: 1`); clean build passed `@axe-core/playwright` (`exitCode: 0`, `0` violations, `0` incomplete, `30` passes, `0` undersized targets, `0` missing `alt`, video `<track>` captions present, `3px solid` Tab rings, `reducedMotionMatch: true`).

## 5. PowerShell Maintenance Scripts Verification

All 7 scripts in `d:\TNXProduction\Antigravity-Maintenance-Scripts\` executed cleanly with exit code `0`:
`Check-AntigravityEnvironment.ps1` (`11/11 [PASS]`), `Test-AntigravityMCP.ps1`, `Validate-AntigravitySkills.ps1 -WorkspacePath "d:\TNXProduction"` (`38` user skills, `~4015` tokens), `Repair-AntigravityEnvironment.ps1 -CheckOnly`, `Update-AntigravityTools.ps1 -CheckOnly` (`Node v26.15.0 = latest LTS`), `Backup-AntigravityConfiguration.ps1 -Label "resumed_verified"` (`20261217-112537_resumed_verified`), and `Restore-AntigravityConfiguration.ps1 -List` / `-BackupName "20261217-112537_resumed_verified" -CheckOnly`.
