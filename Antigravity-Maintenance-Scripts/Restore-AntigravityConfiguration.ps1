[CmdletBinding()]
param(
    [string]$BackupName,
    [switch]$List,
    [switch]$CheckOnly
)

$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot "Antigravity-Maintenance-Common.ps1")
$log = Initialize-AgyLog -ScriptName "Restore-AntigravityConfiguration"
$p = Get-AgyPaths

if (-not (Test-Path $p.BackupsDir)) {
    Write-AgyLog -Level "WARN" -Message "No backups directory found at $($p.BackupsDir)" -LogFile $log
    exit 1
}

$backups = Get-ChildItem $p.BackupsDir -Directory | Sort-Object Name -Descending
if ($List -or -not $BackupName) {
    Write-Output "Available backups in $($p.BackupsDir):"
    $backups | Select-Object Name, LastWriteTime | Format-Table -AutoSize
    exit 0
}

$srcDir = Join-Path $p.BackupsDir $BackupName
if (-not (Test-Path $srcDir)) {
    Write-AgyLog -Level "FAIL" -Message "Backup not found: $srcDir" -LogFile $log
    exit 1
}

$mcpSrc = Join-Path $srcDir "mcp_config.json"
if (Test-Path $mcpSrc) {
    $raw = [System.IO.File]::ReadAllText($mcpSrc)
    if ($raw.Trim().Length -gt 0) {
        $null = $raw | ConvertFrom-Json
    }
    if (-not $CheckOnly) {
        $safety = Invoke-AgySafeBackup -Tag "pre-restore"
        Write-AgyLog -Level "INFO" -Message "Safety snapshot before restore: $safety" -LogFile $log
        Copy-Item -Path $mcpSrc -Destination $p.McpConfigPath -Force
        Write-AgyLog -Level "PASS" -Message "Restored mcp_config.json from $BackupName" -LogFile $log
    } else {
        Write-AgyLog -Level "INFO" -Message "[CheckOnly] Validated $mcpSrc ready for restore" -LogFile $log
    }
} else {
    Write-AgyLog -Level "WARN" -Message "No mcp_config.json in backup $BackupName" -LogFile $log
}

Write-Output "Log saved: $log"
