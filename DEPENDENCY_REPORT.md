# Dependency Report

## Global & User-Scope System Tools

| Tool | Location | Verified Version | Status | Notes |
|---|---|---|---|---|
| Windows / PowerShell | System | Win11 `10.0.26300.0` (AMD64), PS `5.1.26100.10248` | Verified | `ExecutionPolicy: RemoteSigned` |
| Node.js (User LTS) | `C:\Users\user\AppData\Local\Programs\nodejs\node.exe` | `v26.15.0` (`npm 11.21.3`, `npx 11.21.3`) | Installed & Verified | SHA256 verified against `nodejs.org/dist/v26.15.0/SHASUMS256.txt`; added to User PATH |
| Node.js (System Machine) | `C:\Program Files\nodejs\node.exe` | `v20.17.0` (`npm 10.8.2`) | Outdated (Machine scope) | Precedes User PATH in default Windows PATH; requires Admin UAC to upgrade system-wide (see `REMAINING_ISSUES.md`) |
| FFmpeg / FFprobe | `C:\Users\user\AppData\Local\Programs\ffmpeg\bin\` | `9.1-full_build` (`gyan.dev`) | Installed & Verified | SHA256 `f9a83be8f97b8989a223a15e4af234accd0842bacf7c126af5a3aae759785e48`; added to User PATH |
| Git | `C:\Program Files\Git\cmd\git.exe` | `2.56.1.windows.1` | Verified | Pre-installed |
| Python | `C:\Python315\python.exe` | `3.15.2` | Verified | Runs `ui-ux-pro-max` scripts |
| Google Chrome | `C:\Program Files\Google\Chrome\Application\chrome.exe` | `v158.0.8127.109` | Verified | Used by Chrome DevTools MCP, Playwright MCP, Lighthouse |
| Microsoft Edge | `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe` | `v159.0.4402.55` | Verified | Pre-installed |
| Antigravity App / CLI | `%LOCALAPPDATA%\Programs\Antigravity\`, `agy` | App `1.3.5`, CLI `44.9.1`, LS `hub-2.41.1` | Verified | Running & responsive |
| Playwright Browser Cache | `%LOCALAPPDATA%\ms-playwright\` | `chromium-1259`, `firefox-1586`, `webkit-2405`, `ffmpeg-1013` | Verified | Compatible with `playwright@1.66.0` |

## Isolated MCP Server Runtime (`%LOCALAPPDATA%\Programs\antigravity-mcp`)

- `chrome-devtools-mcp`: `1.16.0`
- `@playwright/mcp`: `0.0.87` (`Playwright 1.66.0-alpha-2026-12-10`)

## Isolated Verification Project Packages (`d:\TNXProduction\Antigravity-Environment-Verification`)

Installed cleanly via `npm install --no-audit --no-fund` with zero `--force` or `--legacy-peer-deps` flags and verified via TypeScript + Vite build + ESM import probe (`scripts/verify-packages.mjs`):

| Package | Verified Version | Purpose |
|---|---|---|
| `gsap` | `3.15.1` | Core animation, Timeline, ScrollTrigger, TextPlugin |
| `@gsap/react` | `2.1.2` | `useGSAP` React scope & cleanup |
| `lenis` | `1.3.16` | Smooth scroll inertia |
| `three` | `0.187.0` (r187) | 3D WebGL & GLSL `ShaderMaterial` |
| `@react-three/fiber` | `9.8.2` | React Three Fiber renderer |
| `@react-three/drei` | `10.7.9` | R3F helper components |
| `@react-three/postprocessing` | `3.2.2` | R3F post-processing passes |
| `postprocessing` | `6.39.6` | Core post-processing (`three < 0.188.0` peer satisfied by `0.187.0`) |
| `playwright` | `1.66.0` | Headless browser automation & emulation |
| `@playwright/test` | `1.59.0` | E2E test runner |
| `pixelmatch` | `7.1.0` | Pixel-by-pixel visual diffing |
| `pngjs` | `7.0.0` | PNG encode/decode for visual diffs |
| `sharp` | `0.35.6` | Responsive WebP image generation |
| `lighthouse` | `13.9.0` | Core Web Vitals & category auditing |
| `chrome-launcher` | `1.2.1` | Headless Chrome launcher for Lighthouse |
| `axe-core` | `4.14.1` | WCAG accessibility rule engine |
| `@axe-core/playwright` | `4.11.0` | Playwright accessibility integration |
| `@vimeo/player` | `2.30.2` | Vimeo Player SDK |
| `typescript` | `5.9.3` | Strict type-checking (`tsc --noEmit`) |
| `vite` | `8.4.4` | Build & preview server |
| `react` / `react-dom` | `19.3.1` | UI runtime |
| `next` | `16.5.2` | Verified peer-clean install & module resolution |
| `sass` | `1.109.0` (Dart Sass) | SCSS compilation |
