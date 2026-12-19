[CmdletBinding()]
param(
    [switch]$CheckOnly
)

$ErrorActionPreference = 'Continue'
. (Join-Path $PSScriptRoot "Antigravity-Maintenance-Common.ps1")
$log = Initialize-AgyLog -ScriptName "Update-AntigravityTools"
$p = Get-AgyPaths

$nodeInfo = Resolve-CompatibleNode -LocalNodeDir $p.LocalNodeDir
if (-not $nodeInfo.Compatible) {
    Write-AgyLog -Level "FAIL" -Message "Compatible Node.js not found" -LogFile $log
    exit 1
}
$nodeDir = Split-Path $nodeInfo.Path
$npmCli = Join-Path $nodeDir "node_modules\npm\bin\npm-cli.js"

Write-AgyLog -Level "INFO" -Message "Checking MCP server package versions (CheckOnly=$CheckOnly)" -LogFile $log
if (Test-Path $p.McpRuntimeDir) {
    Push-Location $p.McpRuntimeDir
    $outdated = if (Test-Path $npmCli) { & $nodeInfo.Path $npmCli outdated --json 2>$null | Out-String } else { & (Join-Path $nodeDir "npm.cmd") outdated --json 2>$null | Out-String }
    Write-AgyLog -Message "npm outdated: $outdated" -LogFile $log
    if (-not $CheckOnly) {
        $bkp = Invoke-AgySafeBackup -Tag "pre-update"
        Write-AgyLog -Level "INFO" -Message "Backup saved: $bkp" -LogFile $log
        if (Test-Path $npmCli) {
            & $nodeInfo.Path $npmCli update --no-audit --no-fund 2>&1 | ForEach-Object { Write-AgyLog -Message $_ -LogFile $log }
            & $nodeInfo.Path $npmCli install --no-audit --no-fund chrome-devtools-mcp@latest @playwright/mcp@latest 2>&1 | ForEach-Object { Write-AgyLog -Message $_ -LogFile $log }
        } else {
            & (Join-Path $nodeDir "npm.cmd") update --no-audit --no-fund 2>&1 | ForEach-Object { Write-AgyLog -Message $_ -LogFile $log }
            & (Join-Path $nodeDir "npm.cmd") install --no-audit --no-fund chrome-devtools-mcp@latest @playwright/mcp@latest 2>&1 | ForEach-Object { Write-AgyLog -Message $_ -LogFile $log }
        }
    }
    Pop-Location
}

Write-AgyLog -Level "INFO" -Message "Checking upstream Node LTS and FFmpeg availability" -LogFile $log
try {
    $dist = Invoke-RestMethod -Uri "https://nodejs.org/dist/index.json" -TimeoutSec 15
    $latestLts = ($dist | Where-Object { $_.lts } | Select-Object -First 1).version
    Write-AgyLog -Level "INFO" -Message "Installed local Node=$($nodeInfo.Version) | Latest upstream LTS=$latestLts" -LogFile $log
} catch {
    Write-AgyLog -Level "WARN" -Message "Could not query nodejs.org dist index: $_" -LogFile $log
}

if (-not $CheckOnly) {
    Write-AgyLog -Level "INFO" -Message "Re-verifying MCP handshake and skills after update..." -LogFile $log
    & (Join-Path $PSScriptRoot "Test-AntigravityMCP.ps1")
    & (Join-Path $PSScriptRoot "Validate-AntigravitySkills.ps1")
}

Write-Output "Log saved: $log"
