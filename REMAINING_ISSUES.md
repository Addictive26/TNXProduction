# Remaining Issues & Optional Manual Steps

1. **System-Wide Machine `PATH` Node.js (`C:\Program Files\nodejs\node.exe` = `v20.17.0`)**
   - **Status:** 🟠 Requires Administrator (UAC) elevation to modify `C:\Program Files\nodejs\`.
   - **Impact:** Antigravity MCP servers and all maintenance scripts are unaffected because they invoke the verified user-scope `Node.js v26.15.0` LTS (`C:\Users\user\AppData\Local\Programs\nodejs\node.exe`) directly. However, in default Windows shells, Windows prepends Machine `PATH` (`C:\Program Files\nodejs\`) ahead of User `PATH`, so running bare `node --version` in an unmodified shell still resolves `v20.17.0`.
   - **Optional Manual Action (Elevated Administrator PowerShell):**
     ```powershell
     winget upgrade --id OpenJS.NodeJS.LTS --exact --accept-source-agreements --accept-package-agreements
     ```

2. **Top-Level Antigravity Tool & Skill Injection (`b58e24d0-b2cb-4ff1-97d5-eabdf34ac937`)**
   - **Status:** 🟢 Resolved in resumed session (`2026-12-17T11:25+05:30`).
   - **Verified Live Behavior:** Top-level session now directly declares all `37` `chrome-devtools` MCP tools, all `25` `playwright` MCP tools (`call_mcp_tool`), and all `38` user skills (`54` total via Language Server `GetAllSkills`). Both MCP servers were exercised directly from the top-level agent via `call_mcp_tool` with `0` console errors.

3. **Stale Legacy MCP Tool Schema Caches (`~/.gemini/antigravity/mcp/context7`, `sql-tools`)**
   - **Status:** ⚪ Preserved intentionally. Those cached tool schema directories existed prior to this audit while `mcp_config.json` was empty and were left untouched so no unrelated user data was deleted.
