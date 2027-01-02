<#
.SYNOPSIS
    Install, update, or uninstall Witty Terminal on Windows.

.EXAMPLE
    irm https://witty-terminal.github.io/install.ps1 | iex
    & ([scriptblock]::Create((irm https://witty-terminal.github.io/install.ps1))) -Version 0.0.17
    & ([scriptblock]::Create((irm https://witty-terminal.github.io/install.ps1))) -Uninstall
#>
[CmdletBinding()]
param(
    [string]$Version = "latest",
    [string]$InstallDir = (Join-Path $env:LOCALAPPDATA "Witty"),
    [switch]$Uninstall
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$Repo = "witty-terminal/witty"
$BinDir = Join-Path $InstallDir "bin"

function Update-UserPath {
    param(
        [string]$Entry,
        [switch]$Remove
    )
    $current = [Environment]::GetEnvironmentVariable("Path", "User")
    $parts = @()
    if (-not [string]::IsNullOrWhiteSpace($current)) {
        $parts = $current.Split(";") | Where-Object { -not [string]::IsNullOrWhiteSpace($_) }
    }
    $normalizedEntry = $Entry.TrimEnd("\")
    if ($Remove) {
        $filtered = $parts | Where-Object { $_.TrimEnd("\") -ine $normalizedEntry }
        if ($filtered.Count -ne $parts.Count) {
            [Environment]::SetEnvironmentVariable("Path", ($filtered -join ";"), "User")
            Write-Host "Removed $Entry from user PATH."
        }
        return
    }
    $exists = $parts | Where-Object { $_.TrimEnd("\") -ieq $normalizedEntry }
    if (-not $exists) {
        $newPath = if ($parts.Count -gt 0) { ($parts + $Entry) -join ";" } else { $Entry }
        [Environment]::SetEnvironmentVariable("Path", $newPath, "User")
        Write-Host "Added $Entry to user PATH."
    }
    if (-not (($env:Path.Split(";") | Where-Object { $_.TrimEnd("\") -ieq $normalizedEntry }))) {
        $env:Path = "$Entry;$env:Path"
    }
}

if ($Uninstall) {
    if (Test-Path -LiteralPath $InstallDir) {
        Remove-Item -LiteralPath $InstallDir -Recurse -Force
        Write-Host "Removed $InstallDir."
    } else {
        Write-Host "Witty is not installed at $InstallDir."
    }
    Update-UserPath -Entry $BinDir -Remove
    Write-Host "User configuration was preserved."
    return
}

$archRaw = if ($env:PROCESSOR_ARCHITEW6432) { $env:PROCESSOR_ARCHITEW6432 } else { $env:PROCESSOR_ARCHITECTURE }
switch ($archRaw) {
    "AMD64" { $arch = "x86_64" }
    "ARM64" { $arch = "aarch64" }
    default { throw "Unsupported Windows architecture: $archRaw" }
}

$baseUrl = if ($Version -eq "latest") {
    "https://github.com/$Repo/releases/latest/download"
} else {
    "https://github.com/$Repo/releases/download/$Version"
}

$archiveName = "witty-windows-$arch.zip"
$tmpDir = Join-Path ([System.IO.Path]::GetTempPath()) ("witty-install-" + [Guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Path $tmpDir -Force | Out-Null

try {
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    $sumsPath = Join-Path $tmpDir "SHA256SUMS"
    $archivePath = Join-Path $tmpDir $archiveName
    $extractPath = Join-Path $tmpDir "extract"

    Write-Host "Downloading $archiveName ($Version) and SHA256SUMS..."
    Invoke-WebRequest -Uri "$baseUrl/SHA256SUMS" -OutFile $sumsPath -UseBasicParsing
    Invoke-WebRequest -Uri "$baseUrl/$archiveName" -OutFile $archivePath -UseBasicParsing

    $expected = $null
    foreach ($line in (Get-Content -LiteralPath $sumsPath)) {
        if ($line -match "^([0-9a-fA-F]{64})\s+\*?(.+)$" -and $Matches[2].Trim() -eq $archiveName) {
            $expected = $Matches[1].ToLowerInvariant()
            break
        }
    }
    if (-not $expected) {
        throw "Could not find SHA-256 entry for $archiveName in SHA256SUMS."
    }

    $actual = (Get-FileHash -LiteralPath $archivePath -Algorithm SHA256).Hash.ToLowerInvariant()
    if ($expected -ne $actual) {
        throw "SHA-256 mismatch for ${archiveName}: expected $expected, got $actual"
    }
    Write-Host "Verified SHA-256 for $archiveName."

    Expand-Archive -LiteralPath $archivePath -DestinationPath $extractPath -Force
    $sourceRoot = Join-Path $extractPath "witty"
    $exeSource = Join-Path $sourceRoot "bin\witty.exe"
    if (-not (Test-Path -LiteralPath $exeSource)) {
        throw "Archive did not contain witty\bin\witty.exe."
    }

    $parentDir = Split-Path -Parent $InstallDir
    if ($parentDir -and -not (Test-Path -LiteralPath $parentDir)) {
        New-Item -ItemType Directory -Path $parentDir -Force | Out-Null
    }
    if (Test-Path -LiteralPath $InstallDir) {
        Remove-Item -LiteralPath $InstallDir -Recurse -Force
    }
    Copy-Item -LiteralPath $sourceRoot -Destination $InstallDir -Recurse -Force
    Update-UserPath -Entry $BinDir

    $wittyExe = Join-Path $BinDir "witty.exe"
    $wittyCli = Join-Path $BinDir "witty.com"
    $versionBin = if (Test-Path -LiteralPath $wittyCli) { $wittyCli } else { $wittyExe }
    $verOut = (& $versionBin --version 2>$null | Select-Object -First 1)
    Write-Host ""
    Write-Host "Witty installed: $verOut"
    Write-Host "Binary: $wittyExe"
    Write-Host ""
    Write-Host "Next steps:"
    Write-Host "  witty +init-config     Generate a starter config.witty"
    Write-Host "  witty +ssh <host>      Connect with automatic terminfo setup"
    Write-Host "  witty +list-themes     Browse built-in color themes"
    Write-Host ""
    Write-Host "Update:    irm https://witty-terminal.github.io/install.ps1 | iex"
    Write-Host "Uninstall: & ([scriptblock]::Create((irm https://witty-terminal.github.io/install.ps1))) -Uninstall"
} finally {
    if (Test-Path -LiteralPath $tmpDir) {
        Remove-Item -LiteralPath $tmpDir -Recurse -Force
    }
}
