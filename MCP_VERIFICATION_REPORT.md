# MCP Verification Report

**Configuration File:** `C:\Users\user\.gemini\config\mcp_config.json`  
**Language Server Endpoint Verified:** `GetMcpServerStates` & `RefreshMcpServers`  
**CLI Verified:** `agy mcp list`

## Root Causes Diagnosed & Fixed

1. **Corrupted Empty Config:** `C:\Users\user\.gemini\config\mcp_config.json` existed as a `0`-byte file (`agy mcp list` reported `No MCP servers configured.`).
2. **Incompatible System Node.js:** Machine `PATH` (`C:\Program Files\nodejs\node.exe`) is `v20.17.0`, which causes `chrome-devtools-mcp@1.16.0` (`engines: ^20.19.0 || ^22.12.0 || >=23`) to exit immediately with `ERROR: chrome-devtools-mcp does not support Node v20.17.0`.
3. **Windows `npx` Shim & Path Precedence:** On Windows, Machine `PATH` precedes User `PATH`, so configuring bare `"command": "npx"` invokes `v20.17.0`. Resolving directly to `C:\Users\user\AppData\Local\Programs\nodejs\node.exe` launching locally installed entrypoints inside `C:\Users\user\AppData\Local\Programs\antigravity-mcp\node_modules\` guarantees `v26.15.0` LTS, avoids `cmd.exe` shim overhead, and eliminates `npx` download latency.

## Configured Servers

| Server Name | Package & Version | Command & Flags | Security / Isolation | Protocol Init | Language Server State | Discovered Tools |
|---|---|---|---|---|---|---|
| `chrome-devtools` | `chrome-devtools-mcp@1.16.0` | `node.exe .../chrome-devtools-mcp.js --isolated --no-usage-statistics` | Temporary isolated Chrome profile (`--isolated`), telemetry disabled, no public debug ports | Pass (`2024-11-05`) | `MCP_SERVER_STATUS_READY` | 37 lazy tools cached in `~/.gemini/antigravity/mcp/chrome-devtools` |
| `playwright` | `@playwright/mcp@0.0.87` (`Playwright 1.66.0-alpha`) | `node.exe .../@playwright/mcp/cli.js --isolated --browser chrome` | Temporary isolated Chrome profile (`--isolated`), Chrome `v158.0.8127.109` | Pass (`2024-11-05`) | `MCP_SERVER_STATUS_READY` | 25 lazy tools cached in `~/.gemini/antigravity/mcp/playwright` |

## Live Antigravity Invocation Verification (Direct Top-Level `call_mcp_tool`)

Verified directly from the top-level Antigravity agent session via `call_mcp_tool` (`GetMcpServerStates`: `chrome-devtools` -> `MCP_SERVER_STATUS_READY` [37 tools], `playwright` -> `MCP_SERVER_STATUS_READY` [25 tools]) against the local preview server (`http://127.0.0.1:4173/`):

- **Chrome DevTools MCP:** Invoked `new_page` (`isolatedContext: "ag-verify-cdt"`, `pageId: 6`), `take_snapshot`, `get_css_styles` (`uid: "9_14"`, verified `h1.hero-title` computed `font-size: 60px`, `line-height: 64.8px`, `clamp(2rem,5vw,3.75rem)`, resolved CSS custom properties), `take_screenshot` (saved offloaded PNG via `.system_generated/steps/485/media_0.png`; note explicit `filePath` writes require canonical workspace-root path matching), `list_console_messages` (`0` messages), `list_network_requests` (`8/8` requests `200`/`206`), `evaluate_script` (`hasCanvas: true`, `videoReady: 4`, `heroOpacity: "1"`), `click` (GSAP hero entrance reverse & replay toggle), `resize_page` (`390x844` -> Chrome desktop enforced `500px` min width, `overflowX: false`; restored `1440x900`), `performance_start_trace` (`reload: true, autoStop: true` -> `NAVIGATION_0`, `LCP 246 ms`, `TTFB 10 ms`, `Render delay 236 ms`, `CLS 0.00`), `performance_analyze_insight` (`LCPBreakdown`), `close_page` (`pageId: 6` closed cleanly).
- **Playwright MCP:** Invoked `browser_navigate` (`http://127.0.0.1:4173/`), `browser_snapshot`, `browser_take_screenshot` (`Antigravity-Environment-Verification/verification-artifacts/pw-home.png`), `browser_hover`, `browser_click` (modal opener `e26` + form submit `e68`), `browser_press_key` (`Escape` dismissed `dialog "Environment Diagnostics Modal"` and restored `[active]` focus to `e26`; `Tab` focus advance), `browser_fill_form` (`Verification Engineer` / `qa@example.com` -> `role="status"` confirmation), `browser_evaluate` (scroll down `1935 px` / `scrollHeight: 2852` and back to `0`), `browser_resize` (`390x844` -> `clientWidth: 375`, `scrollWidth: 375`, `overflowX: false`), `browser_console_messages` (`all: true, level: "error"` -> `0` errors / `0` warnings), `browser_close`.
