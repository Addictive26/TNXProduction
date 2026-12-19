# Shared non-credential utilities for Antigravity Windows maintenance scripts.

function Initialize-AgyLog {
    param([string]$ScriptName, [string]$LogDir = (Join-Path $PSScriptRoot "logs"))
    if (-not (Test-Path $LogDir)) { New-Item -ItemType Directory -Force -Path $LogDir | Out-Null }
    $ts = Get-Date -Format "yyyyMMdd-HHmmss"
    return (Join-Path $LogDir "${ScriptName}_${ts}.log")
}

function Write-AgyLog {
    param(
        [string]$Message,
        [ValidateSet("INFO","PASS","WARN","FAIL")][string]$Level = "INFO",
        [string]$LogFile
    )
    $line = "[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] [$Level] $Message"
    Write-Output $line
    if ($LogFile) {
        Add-Content -Path $LogFile -Value $line -Encoding UTF8
    }
}

function Get-AgyPaths {
    $userProfile = [Environment]::GetFolderPath("UserProfile")
    $localAppData = [Environment]::GetFolderPath("LocalApplicationData")
    [PSCustomObject]@{
        UserProfile   = $userProfile
        LocalAppData  = $localAppData
        GeminiConfig  = Join-Path $userProfile ".gemini\config"
        McpConfigPath = Join-Path $userProfile ".gemini\config\mcp_config.json"
        ConfigJson    = Join-Path $userProfile ".gemini\config\config.json"
        GlobalSkills  = Join-Path $userProfile ".gemini\config\skills"
        CrossSkills   = Join-Path $userProfile ".agents\skills"
        BackupsDir    = Join-Path $userProfile ".gemini\config\backups"
        LocalNodeDir  = Join-Path $localAppData "Programs\nodejs"
        LocalFfmpeg   = Join-Path $localAppData "Programs\ffmpeg\bin"
        McpRuntimeDir = Join-Path $localAppData "Programs\antigravity-mcp"
        PlaywrightCache = Join-Path $localAppData "ms-playwright"
    }
}

function Resolve-CompatibleNode {
    param([string]$LocalNodeDir)
    $candidates = @()
    $localExe = Join-Path $LocalNodeDir "node.exe"
    if (Test-Path $localExe) { $candidates += $localExe }
    $cmd = Get-Command node -ErrorAction SilentlyContinue
    if ($cmd) { $candidates += $cmd.Source }

    foreach ($exe in $candidates) {
        try {
            $verRaw = (& $exe --version 2>$null).Trim()
            if ($verRaw -match '^v(\d+)\.(\d+)\.(\d+)') {
                $maj = [int]$Matches[1]; $min = [int]$Matches[2]
                $ok = ($maj -eq 20 -and $min -ge 19) -or ($maj -eq 22 -and $min -ge 12) -or ($maj -ge 23)
                if ($ok) {
                    return [PSCustomObject]@{ Path = $exe; Version = $verRaw; Compatible = $true }
                }
            }
        } catch {}
    }
    return [PSCustomObject]@{ Path = ($candidates | Select-Object -First 1); Version = "incompatible/missing"; Compatible = $false }
}

function Invoke-AgySafeBackup {
    param([string]$Tag = "auto")
    $p = Get-AgyPaths
    $ts = Get-Date -Format "yyyyMMdd-HHmmss"
    $dest = Join-Path $p.BackupsDir "${ts}_${Tag}"
    New-Item -ItemType Directory -Force -Path $dest | Out-Null

    foreach ($file in @($p.McpConfigPath, $p.ConfigJson)) {
        if (Test-Path $file) {
            Copy-Item -Path $file -Destination (Join-Path $dest (Split-Path $file -Leaf)) -Force
        }
    }
    $lockFile = Join-Path $p.UserProfile ".agents\.skill-lock.json"
    if (Test-Path $lockFile) {
        Copy-Item -Path $lockFile -Destination (Join-Path $dest ".skill-lock.json") -Force
    }
    return $dest
}
