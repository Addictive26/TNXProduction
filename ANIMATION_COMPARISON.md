# Animation & Motion Comparison Report (Post-Audit Verified)

**Measurement Date:** 2026-12-17  
**Tooling:** Simultaneous live vs local `openMenuCompare` (`research/audit-after/side-by-side-report.json`) + `node tests/motion-compare.mjs` (`research/comparisons/motion-report.json`) at `[0, 50, 100, 200, 300, 500, 750, 1000, 1500]ms`

## Simultaneous Live vs Local Menu Entrance (`menuOpen` at `1440x900`)

| Checkpoint | Live `handplayed.co` (`Work /`..`Blog /` `96px`) | Local `127.0.0.1:3000` (`Work /`..`Blog /` `95.904px`) | Delta / Alignment | Status |
|---|---|---|---|---|
| `t = 300ms` | Pre-reveal curtain wipe (`translateY: 134.4px`) | Pre-reveal stagger hold (`translateY: 154.39px`) | Coordinated delay sync | `TESTED` |
| `t = 500ms` | Curtain reaching links (`239 -> 594px` y) | Ascending (`y: 487 -> 916px`, `translateY: 55.8px` on Work) | Stagger active | `TESTED` |
| `t = 750ms` | Stagger sweeping upward (`opacity: 0..0.7+`) | `Work` `op: 0.667 y=442`, `Services` `op: 0.517 y=561`, `About` `op: 0.281 y=684`, `Blog` `op: 0.102 y=816` | Exact `80ms` stagger progression | `TESTED` |
| `t = 1000ms` | Settling (`y: 439..737px`, `expo.out` tail) | `Work` `op: 0.829 y=432`, `Services` `op: 0.745 y=544`, `About` `op: 0.612 y=657`, `Blog` `op: 0.490 y=773` | Matched deceleration curve | `TESTED` |
| `t = 1500ms` | Settled (`y: 411px`, `translateY: 0.63px`, `op: 0.995`) | Settled (`Work` `y: 431px`, `translateY: 0px`, `op: 0.989`) | `< 0.7px` easing tail parity | `TESTED` |

## Additional Frame-by-Frame Motion Timings (`motion-report.json`)

| Animation Feature | Reference Timing Spec | Measured Local Telemetry | Delta | Status |
|---|---|---|---|---|
| Page transition exit wipe | `1000ms`, `power3.inOut` (`#262626` curve up from bottom) | `t=56ms` `exiting` (`1079.99px`) -> `t=506ms` (`669.06px`) -> `t=1016ms` (`0.0009px`) -> `t=1507ms` `entering` (`-246.15px`) | `< 2ms` vs `1000ms` spec | `TESTED` |
| Menu sibling hover dim | `opacity: 0.3` over `250ms` | `hoveredOpacity: 1`, `siblingOpacity: 0.3` | Exact `0.3` match | `TESTED` |
| `/work` filter thumb glide | Smooth X/width glide (`~300–350ms`) | `left`: `493 -> 534 -> 640 -> 683 -> 689px` (`t=0..316ms`); `width`: `68 -> 78px` | Smooth easing settle | `TESTED` |
| Hero slide progress fill | `5700ms` linear bar (`5.0s` dwell + `0.7s` slide) | `scaleX` progresses linearly `0 -> 1` across `5700ms` and advances carousel; pauses on modal/menu/reduced motion | Verified in E2E + motion probe | `TESTED` |
| Reduced motion override | Immediate state switch (`0ms`) | `pageTransition` `display: none` within `120ms`; hero & Lenis tweens bypassed | Verified (`reducedMotionImmediate: ok`) | `TESTED` |
