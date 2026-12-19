[CmdletBinding()]
param(
    [string]$Label = "manual"
)

$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot "Antigravity-Maintenance-Common.ps1")
$log = Initialize-AgyLog -ScriptName "Backup-AntigravityConfiguration"
$p = Get-AgyPaths

$dest = Invoke-AgySafeBackup -Tag $Label
# Also archive metadata manifest of user skills (names & paths only, zero secrets)
$manifest = @{
    timestamp = (Get-Date).ToString("o")
    label = $Label
    globalSkills = if (Test-Path $p.GlobalSkills) { @(Get-ChildItem $p.GlobalSkills -Directory | Select-Object -ExpandProperty Name) } else { @() }
    crossToolSkills = if (Test-Path $p.CrossSkills) { @(Get-ChildItem $p.CrossSkills -Directory | Select-Object -ExpandProperty Name) } else { @() }
} | ConvertTo-Json -Depth 4
[System.IO.File]::WriteAllText((Join-Path $dest "skills-inventory.json"), $manifest, (New-Object System.Text.UTF8Encoding($false)))

Write-AgyLog -Level "PASS" -Message "Configuration backed up safely to $dest" -LogFile $log
Write-Output "Backup directory: $dest"
Write-Output "Log saved: $log"
