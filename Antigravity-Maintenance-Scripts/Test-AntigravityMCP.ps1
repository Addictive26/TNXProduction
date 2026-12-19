[CmdletBinding()]
param(
    [int]$TimeoutSeconds = 25
)

$ErrorActionPreference = 'Continue'
. (Join-Path $PSScriptRoot "Antigravity-Maintenance-Common.ps1")
$log = Initialize-AgyLog -ScriptName "Test-AntigravityMCP"
$p = Get-AgyPaths

if (-not (Test-Path $p.McpConfigPath)) {
    Write-AgyLog -Level "FAIL" -Message "Missing $($p.McpConfigPath)" -LogFile $log
    exit 1
}

$cfg = Get-Content $p.McpConfigPath -Raw | ConvertFrom-Json
$nodeInfo = Resolve-CompatibleNode -LocalNodeDir $p.LocalNodeDir
if (-not $nodeInfo.Compatible) {
    Write-AgyLog -Level "FAIL" -Message "No compatible Node.js runtime found" -LogFile $log
    exit 1
}

$tmpJs = Join-Path $env:TEMP "agy-mcp-probe-$([guid]::NewGuid().ToString('N')).mjs"
$probeCode = @'
import { spawn } from 'node:child_process';
import fs from 'node:fs';

const cfg = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const timeoutMs = Number(process.argv[3] || 20000);
const out = [];

function probe(name, spec) {
  return new Promise((resolve) => {
    const child = spawn(spec.command, spec.args || [], { stdio: ['pipe', 'pipe', 'pipe'] });
    let buf = ''; let err = ''; let settled = false;
    const responses = new Map();
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      child.kill();
      resolve({ name, ok: false, error: 'timeout', stderr: err.slice(0, 400) });
    }, timeoutMs);

    child.stderr.on('data', (d) => { err += d.toString(); });
    child.stdout.on('data', (d) => {
      buf += d.toString();
      const lines = buf.split(/\r?\n/);
      buf = lines.pop() ?? '';
      for (const line of lines) {
        if (!line.trim()) continue;
        try {
          const msg = JSON.parse(line);
          if (msg.id !== undefined) responses.set(msg.id, msg);
        } catch {}
      }
      if (responses.has(1) && responses.has(2) && !settled) {
        settled = true;
        clearTimeout(timer);
        child.kill();
        const tools = responses.get(2)?.result?.tools?.map((t) => t.name) ?? [];
        resolve({ name, ok: tools.length > 0, serverInfo: responses.get(1)?.result?.serverInfo, toolCount: tools.length });
      }
    });
    child.on('error', (e) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({ name, ok: false, error: e.message });
    });

    const send = (m) => child.stdin.write(JSON.stringify(m) + '\n');
    send({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'mcp-tester', version: '1.0.0' } } });
    setTimeout(() => {
      send({ jsonrpc: '2.0', method: 'notifications/initialized' });
      send({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} });
    }, 300);
  });
}

for (const [name, spec] of Object.entries(cfg.mcpServers || {})) {
  if (spec.disabled || !spec.command) continue;
  out.push(await probe(name, spec));
}
console.log(JSON.stringify(out, null, 2));
if (out.some((r) => !r.ok)) process.exit(1);
'@
[System.IO.File]::WriteAllText($tmpJs, $probeCode)

$probeOut = & $nodeInfo.Path $tmpJs $p.McpConfigPath ($TimeoutSeconds * 1000) 2>&1
$exitCode = $LASTEXITCODE
Remove-Item -Force $tmpJs -ErrorAction SilentlyContinue
$probeOut | ForEach-Object { Write-AgyLog -Message $_ -LogFile $log }

# Also check agy mcp list and Language Server RPC if running inside Antigravity
if (Get-Command agy -ErrorAction SilentlyContinue) {
    Write-AgyLog -Message "--- agy mcp list ---" -LogFile $log
    & agy mcp list 2>&1 | ForEach-Object { Write-AgyLog -Message $_ -LogFile $log }
}
if ($env:ANTIGRAVITY_LS_ADDRESS -and $env:ANTIGRAVITY_CSRF_TOKEN) {
    try {
        $h = @{ "Content-Type" = "application/json"; "x-codeium-csrf-token" = $env:ANTIGRAVITY_CSRF_TOKEN }
        $states = Invoke-RestMethod -Uri "http://$($env:ANTIGRAVITY_LS_ADDRESS)/exa.language_server_pb.LanguageServerService/GetMcpServerStates" -Method Post -Headers $h -Body '{}' -TimeoutSec 15
        foreach ($st in $states.states) {
            Write-AgyLog -Level $(if ($st.status -eq 'MCP_SERVER_STATUS_READY') {'PASS'} else {'FAIL'}) -Message "LS State: $($st.spec.serverName) -> $($st.status) ($($st.tools.Count) tools)" -LogFile $log
        }
    } catch {
        Write-AgyLog -Level "WARN" -Message "Could not query LS GetMcpServerStates: $_" -LogFile $log
    }
}

Write-Output "Log saved: $log"
exit $exitCode
