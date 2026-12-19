[CmdletBinding()]
param(
    [string]$WorkspacePath
)

$ErrorActionPreference = 'Continue'
. (Join-Path $PSScriptRoot "Antigravity-Maintenance-Common.ps1")
$log = Initialize-AgyLog -ScriptName "Validate-AntigravitySkills"
$p = Get-AgyPaths

$roots = @($p.CrossSkills, $p.GlobalSkills)
if ($WorkspacePath) {
    $roots += @(
        (Join-Path $WorkspacePath ".agents\skills"),
        (Join-Path $WorkspacePath ".agent\skills")
    )
}

$errors = [System.Collections.Generic.List[string]]::new()
$seen = @{}
$report = [System.Collections.Generic.List[object]]::new()
$totalMetaChars = 0

foreach ($root in $roots) {
    if (-not (Test-Path $root)) { continue }
    Get-ChildItem $root -Directory | Sort-Object Name | ForEach-Object {
        $dir = $_
        $md = Join-Path $dir.FullName "SKILL.md"
        if (-not (Test-Path $md)) {
            $errors.Add("Missing SKILL.md: $($dir.FullName)")
            return
        }
        $raw = [System.IO.File]::ReadAllText($md)
        $bytes = (Get-Item $md).Length
        $lines = ($raw -split "`r?`n").Count
        $fmMatch = [regex]::Match($raw, "(?s)^---\r?\n(.*?)\r?\n---")
        if (-not $fmMatch.Success) {
            $errors.Add("Missing/invalid YAML frontmatter: $md")
            return
        }
        $fm = $fmMatch.Groups[1].Value
        $nm = [regex]::Match($fm, "(?m)^name:\s*(.+)$")
        $sname = if ($nm.Success) { $nm.Groups[1].Value.Trim().Trim('"').Trim("'") } else { "" }
        $desc = ""
        if ($fm -match "(?ms)^description:\s*[>|]-?\s*\r?\n((?:[ \t]+.*\r?\n?)+)") {
            $desc = ($Matches[1] -replace "\r?\n[ \t]+", " ").Trim()
        } elseif ($fm -match "(?m)^description:\s*(.+)$") {
            $desc = $Matches[1].Trim().Trim('"').Trim("'")
        }
        $totalMetaChars += $desc.Length + $sname.Length + $md.Length

        if ($seen.ContainsKey($sname)) {
            Write-AgyLog -Level "WARN" -Message "Duplicate skill name '$sname' ($($seen[$sname]) vs $md)" -LogFile $log
        } else {
            $seen[$sname] = $md
        }
        if ($sname -ne $dir.Name) { $errors.Add("Folder '$($dir.Name)' != frontmatter name '$sname'") }
        if ($sname.Length -gt 64) { $errors.Add("Name >64 chars: $sname") }
        if ($desc.Length -eq 0 -or $desc.Length -gt 1024) { $errors.Add("Description length $($desc.Length) invalid in $sname") }
        if ($bytes -gt 24000) { $errors.Add("SKILL.md >24KB ($bytes B): $sname") }
        if ($lines -gt 500) { $errors.Add("SKILL.md >500 lines ($lines): $sname") }

        foreach ($lk in [regex]::Matches($raw, '\[[^\]]+\]\(([^)#\s]+)\)')) {
            $tgt = $lk.Groups[1].Value
            if ($tgt -match '^(https?:|mailto:|customization:)') { continue }
            $res = Join-Path $dir.FullName ($tgt -replace '/', '\')
            if (-not (Test-Path $res)) { $errors.Add("Broken link in ${sname}: $tgt") }
        }

        $report.Add([PSCustomObject]@{ Name = $sname; Lines = $lines; Bytes = $bytes; DescChars = $desc.Length; Root = $root })
    }
}

$estTokens = [Math]::Ceiling($totalMetaChars / 4)
Write-AgyLog -Level "INFO" -Message "Validated $($report.Count) skills (~$estTokens tokens / 20000 customization budget)" -LogFile $log
$report | Format-Table -AutoSize
foreach ($e in $errors) { Write-AgyLog -Level "FAIL" -Message $e -LogFile $log }
Write-Output "Log saved: $log"
if ($errors.Count -gt 0) { exit 1 }
Write-AgyLog -Level "PASS" -Message "All skills passed validation." -LogFile $log
