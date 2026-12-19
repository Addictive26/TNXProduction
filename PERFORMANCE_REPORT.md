# Performance Engineering Report (Post-Audit Verified)

**Measurement Date:** 2026-12-17  
**Tooling:** Chrome DevTools MCP (`performance_start_trace`, `lighthouse_audit`) on production server (`next start`, `http://127.0.0.1:3000`)

## Core Web Vitals & Lighthouse Scores

| Route | Build / State | Device / Mode | LCP | TTFB | CLS | Lighthouse Accessibility | Lighthouse Best Practices | Lighthouse SEO | Lighthouse Agentic Browsing | Passed / Failed Audits |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| `/home` | Final post-audit build | Desktop (`navigation`) | `458 ms` | `18 ms` | `0.00` | `100` | `100` | `100` | `100` | `52 / 0` |
| `/work` | Final post-audit build | Mobile (`navigation`, `performance_start_trace`) | `757 ms` (`293ms` pre-refactor) | `15 ms` | `0.00` | `100` | `100` | `100` | `100` | `56 / 0` |
| `/our-services` | Pre-refactor verify (`100%` unchanged head/font stack) | Desktop (`navigation`) | — | — | — | `100` | `100` | `100` | `100` | `56 / 0` |

*Target Check:*
- **LCP `< 2.5s`:** Met across `/home` (`458ms`) and `/work` (`757ms`).
- **CLS `< 0.1`:** Met (`0.00`).
- **Console Errors:** `0` (`list_console_messages` clean across Chrome DevTools MCP and Playwright).

## Verified Architecture Optimizations

1. **Zero Render-Blocking Fonts / FOUT:** Self-hosted `satoshi-400.woff2` and `cormorant-300-latin.woff2` preloaded cleanly (`HTTP 200`).
2. **Adjacent Video Preloading on `/home`:** Only current & adjacent slides stream HTTP `206` WebM video clips; distant slides render poster images until adjacent.
3. **Hover-Gated Work Videos:** `/work` card `<video>` elements set `preload="none"` and buffer only on pointer hover/leave.
4. **Unified GSAP Ticker Loop:** Lenis scroll updates execute directly on `gsap.ticker` with `ScrollTrigger.update` and full `prefers-reduced-motion` tear-down.
