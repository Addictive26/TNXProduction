[CmdletBinding()]
param(
    [string]$WorkspacePath = (Get-Location).Path,
    [switch]$Json
)

$ErrorActionPreference = 'Continue'
. (Join-Path $PSScriptRoot "Antigravity-Maintenance-Common.ps1")
$log = Initialize-AgyLog -ScriptName "Check-AntigravityEnvironment"
$p = Get-AgyPaths

$results = [System.Collections.Generic.List[object]]::new()
function Add-Check($Name, $Status, $Detail) {
    $results.Add([PSCustomObject]@{ Component = $Name; Status = $Status; Detail = $Detail })
    $lvl = if ($Status -eq "PASS") { "PASS" } elseif ($Status -eq "WARN") { "WARN" } else { "FAIL" }
    Write-AgyLog -Level $lvl -Message "$Name -> $Status ($Detail)" -LogFile $log
}

# 1. OS & PowerShell
$os = [System.Environment]::OSVersion.VersionString
Add-Check "Windows/PowerShell" "PASS" "$os | PS $($PSVersionTable.PSVersion) | Arch=$env:PROCESSOR_ARCHITECTURE"

# 2. Compatible Node.js
$nodeInfo = Resolve-CompatibleNode -LocalNodeDir $p.LocalNodeDir
if ($nodeInfo.Compatible) {
    Add-Check "Node.js (Compatible LTS)" "PASS" "$($nodeInfo.Version) at $($nodeInfo.Path)"
} else {
    Add-Check "Node.js (Compatible LTS)" "FAIL" "Need >=20.19/22.12/23; found $($nodeInfo.Version) at $($nodeInfo.Path)"
}

# 3. FFmpeg & FFprobe
$ffPath = if (Test-Path (Join-Path $p.LocalFfmpeg "ffmpeg.exe")) { Join-Path $p.LocalFfmpeg "ffmpeg.exe" } else { (Get-Command ffmpeg -ErrorAction SilentlyContinue).Source }
$fpPath = if (Test-Path (Join-Path $p.LocalFfmpeg "ffprobe.exe")) { Join-Path $p.LocalFfmpeg "ffprobe.exe" } else { (Get-Command ffprobe -ErrorAction SilentlyContinue).Source }
if ($ffPath -and $fpPath) {
    $ffVer = (& $ffPath -version 2>&1 | Select-Object -First 1)
    Add-Check "FFmpeg/FFprobe" "PASS" "$ffVer ($ffPath)"
} else {
    Add-Check "FFmpeg/FFprobe" "FAIL" "ffmpeg or ffprobe not found"
}

# 4. Git, Python, Chrome, Edge
$gitCmd = Get-Command git -ErrorAction SilentlyContinue
Add-Check "Git" $(if ($gitCmd) {"PASS"} else {"FAIL"}) $(if ($gitCmd) { & git --version } else { "Missing" })
$pyCmd = Get-Command python -ErrorAction SilentlyContinue
Add-Check "Python" $(if ($pyCmd) {"PASS"} else {"WARN"}) $(if ($pyCmd) { (& python --version 2>&1) } else { "Missing" })

$chrome = @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe", "$($p.LocalAppData)\Google\Chrome\Application\chrome.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
Add-Check "Google Chrome" $(if ($chrome) {"PASS"} else {"FAIL"}) $(if ($chrome) { "v$((Get-Item $chrome).VersionInfo.ProductVersion) ($chrome)" } else { "Not found" })

$edge = @("$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe", "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
Add-Check "Microsoft Edge" $(if ($edge) {"PASS"} else {"WARN"}) $(if ($edge) { "v$((Get-Item $edge).VersionInfo.ProductVersion)" } else { "Not found" })

# 5. Playwright browser cache
$pwBrowsers = if (Test-Path $p.PlaywrightCache) { (Get-ChildItem $p.PlaywrightCache -Directory -ErrorAction SilentlyContinue | Where-Object { $_.Name -match 'chromium|firefox|webkit' }).Count } else { 0 }
Add-Check "Playwright Browsers" $(if ($pwBrowsers -gt 0) {"PASS"} else {"WARN"}) "$pwBrowsers browser directories in $($p.PlaywrightCache)"

# 6. Antigravity & mcp_config.json
$agyCmd = Get-Command agy -ErrorAction SilentlyContinue
Add-Check "Antigravity CLI" $(if ($agyCmd) {"PASS"} else {"WARN"}) $(if ($agyCmd) { (& agy --version 2>&1 | Select-Object -First 1) } else { "Not on PATH" })

if (Test-Path $p.McpConfigPath) {
    try {
        $mcpObj = (Get-Content $p.McpConfigPath -Raw | ConvertFrom-Json)
        $srvNames = @($mcpObj.mcpServers.PSObject.Properties.Name)
        $hasCd = $srvNames -contains "chrome-devtools"
        $hasPw = $srvNames -contains "playwright"
        Add-Check "mcp_config.json" $(if ($hasCd -and $hasPw) {"PASS"} else {"FAIL"}) "Servers: $($srvNames -join ', ')"
    } catch {
        Add-Check "mcp_config.json" "FAIL" "Invalid or empty JSON at $($p.McpConfigPath)"
    }
} else {
    Add-Check "mcp_config.json" "FAIL" "Missing $($p.McpConfigPath)"
}

# 7. Skills count
$gCount = if (Test-Path $p.GlobalSkills) { (Get-ChildItem $p.GlobalSkills -Directory).Count } else { 0 }
$cCount = if (Test-Path $p.CrossSkills) { (Get-ChildItem $p.CrossSkills -Directory).Count } else { 0 }
Add-Check "User Skills" $(if (($gCount + $cCount) -gt 0) {"PASS"} else {"FAIL"}) "Global=$($gCount) (.gemini/config/skills), CrossTool=$($cCount) (.agents/skills)"

if ($Json) { $results | ConvertTo-Json -Depth 4 }
else { $results | Format-Table -AutoSize }
Write-Output "Log saved: $log"
