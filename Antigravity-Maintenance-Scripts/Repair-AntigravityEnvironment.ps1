[CmdletBinding()]
param(
    [switch]$CheckOnly
)

$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot "Antigravity-Maintenance-Common.ps1")
$log = Initialize-AgyLog -ScriptName "Repair-AntigravityEnvironment"
$p = Get-AgyPaths

Write-AgyLog -Message "Starting Antigravity environment check/repair (CheckOnly=$CheckOnly)" -LogFile $log

$nodeInfo = Resolve-CompatibleNode -LocalNodeDir $p.LocalNodeDir
if (-not $nodeInfo.Compatible) {
    Write-AgyLog -Level "FAIL" -Message "Compatible Node.js (>=20.19 / >=22.12 / >=23) not found in $($p.LocalNodeDir) or PATH." -LogFile $log
    exit 1
}
$nodeDir = Split-Path $nodeInfo.Path
$npmCli = Join-Path $nodeDir "node_modules\npm\bin\npm-cli.js"

# 1. Ensure isolated MCP runtime packages exist
$cdJs = Join-Path $p.McpRuntimeDir "node_modules\chrome-devtools-mcp\out\Default\gen\src\bin\chrome-devtools-mcp.js"
$pwJs = Join-Path $p.McpRuntimeDir "node_modules\@playwright\mcp\cli.js"
if (-not (Test-Path $cdJs) -or -not (Test-Path $pwJs)) {
    if ($CheckOnly) {
        Write-AgyLog -Level "FAIL" -Message "MCP server packages missing under $($p.McpRuntimeDir)" -LogFile $log
    } else {
        New-Item -ItemType Directory -Force -Path $p.McpRuntimeDir | Out-Null
        $pkgPath = Join-Path $p.McpRuntimeDir "package.json"
        if (-not (Test-Path $pkgPath)) {
            [System.IO.File]::WriteAllText($pkgPath, '{"name":"antigravity-mcp-servers","version":"1.0.0","private":true}')
        }
        Push-Location $p.McpRuntimeDir
        if (Test-Path $npmCli) {
            & $nodeInfo.Path $npmCli install --no-audit --no-fund chrome-devtools-mcp@latest @playwright/mcp@latest 2>&1 | Out-Null
        } else {
            & (Join-Path $nodeDir "npm.cmd") install --no-audit --no-fund chrome-devtools-mcp@latest @playwright/mcp@latest 2>&1 | Out-Null
        }
        Pop-Location
        Write-AgyLog -Level "PASS" -Message "Installed MCP packages to $($p.McpRuntimeDir)" -LogFile $log
    }
} else {
    Write-AgyLog -Level "PASS" -Message "MCP runtime packages already present" -LogFile $log
}

# 2. Repair mcp_config.json without clobbering unrelated servers
$needsWrite = $false
$cfg = $null
if (Test-Path $p.McpConfigPath) {
    $raw = [System.IO.File]::ReadAllText($p.McpConfigPath)
    if ($raw.Trim().Length -gt 0) {
        try { $cfg = $raw | ConvertFrom-Json } catch { $cfg = $null }
    }
}
if (-not $cfg -or -not $cfg.mcpServers) {
    $cfg = [PSCustomObject]@{ mcpServers = [PSCustomObject]@{} }
    $needsWrite = $true
}

$desired = @{
    "chrome-devtools" = [PSCustomObject]@{ command = $nodeInfo.Path; args = @($cdJs, "--isolated", "--no-usage-statistics") }
    "playwright"      = [PSCustomObject]@{ command = $nodeInfo.Path; args = @($pwJs, "--isolated", "--browser", "chrome") }
}

foreach ($k in $desired.Keys) {
    $cur = $cfg.mcpServers.PSObject.Properties[$k]
    if (-not $cur) {
        $cfg.mcpServers | Add-Member -NotePropertyName $k -NotePropertyValue $desired[$k]
        $needsWrite = $true
    } else {
        $curArgs = @($cur.Value.args) -join '|'
        $newArgs = @($desired[$k].args) -join '|'
        if ($cur.Value.command -ne $desired[$k].command -or $curArgs -ne $newArgs) {
            $cur.Value = $desired[$k]
            $needsWrite = $true
        }
    }
}

if ($needsWrite) {
    if ($CheckOnly) {
        Write-AgyLog -Level "WARN" -Message "mcp_config.json needs repair at $($p.McpConfigPath)" -LogFile $log
    } else {
        $bkp = Invoke-AgySafeBackup -Tag "pre-repair"
        Write-AgyLog -Level "INFO" -Message "Backup saved to $bkp" -LogFile $log
        $jsonOut = $cfg | ConvertTo-Json -Depth 8
        $null = $jsonOut | ConvertFrom-Json
        [System.IO.File]::WriteAllText($p.McpConfigPath, $jsonOut, (New-Object System.Text.UTF8Encoding($false)))
        Write-AgyLog -Level "PASS" -Message "Updated and validated $($p.McpConfigPath)" -LogFile $log
    }
} else {
    Write-AgyLog -Level "PASS" -Message "mcp_config.json already valid and up to date" -LogFile $log
}

# 3. Ensure User PATH contains local nodejs and ffmpeg
if (-not $CheckOnly) {
    $userPath = [Environment]::GetEnvironmentVariable("Path", "User")
    $parts = if ($userPath) { @($userPath -split ';' | Where-Object { $_ -ne '' }) } else { @() }
    $pathChanged = $false
    foreach ($dir in @($p.LocalNodeDir, $p.LocalFfmpeg)) {
        if ((Test-Path $dir) -and ($parts -notcontains $dir)) {
            $parts = @($dir) + $parts
            $pathChanged = $true
            Write-AgyLog -Level "PASS" -Message "Added $dir to User PATH" -LogFile $log
        }
    }
    if ($pathChanged) {
        [Environment]::SetEnvironmentVariable("Path", ($parts -join ';'), "User")
    }
}

Write-Output "Log saved: $log"
