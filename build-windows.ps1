$ErrorActionPreference = "Stop"

$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$FrontendDir = Join-Path $RootDir "frontend"
$BackendDir = Join-Path $RootDir "backend\backend"
$StaticDir = Join-Path $BackendDir "src\main\resources\static"
$IconPath = Join-Path $RootDir "gitpad.ico"
$OutputDir = Join-Path $RootDir "dist-windows"
$StagingDir = Join-Path $RootDir ".jpackage-input"

Write-Host "=== [1/4] Building React Frontend ===" -ForegroundColor Cyan
Push-Location $FrontendDir
try {
    npm install
    if ($LASTEXITCODE -ne 0) { throw "npm install failed with exit code $LASTEXITCODE" }

    npm run build
    if ($LASTEXITCODE -ne 0) { throw "npm run build failed with exit code $LASTEXITCODE" }
} finally {
    Pop-Location
}

Write-Host "=== [2/4] Bundling Frontend into Spring Boot static/ ===" -ForegroundColor Cyan
if (Test-Path $StaticDir) {
    Remove-Item -Path $StaticDir -Recurse -Force
}
New-Item -ItemType Directory -Path $StaticDir -Force | Out-Null
Copy-Item -Path (Join-Path $FrontendDir "dist\*") -Destination $StaticDir -Recurse -Force

Write-Host "=== [3/4] Packaging Spring Boot Fat JAR ===" -ForegroundColor Cyan
Push-Location $BackendDir
try {
    & .\mvnw.cmd clean package -DskipTests
    if ($LASTEXITCODE -ne 0) { throw "Maven package failed with exit code $LASTEXITCODE" }
} finally {
    Pop-Location
}

$TargetDir = Join-Path $BackendDir "target"
$FatJar = Get-ChildItem -Path $TargetDir -Filter "*.jar" |
    Where-Object { $_.Name -notlike "*.jar.original" -and $_.Name -notlike "*-plain.jar" } |
    Select-Object -First 1

if (-not $FatJar) {
    throw "Could not find Spring Boot fat JAR in $TargetDir"
}

Write-Host "=== [4/4] Creating Standalone Windows App (GitPad.exe) via jpackage ===" -ForegroundColor Cyan
$JPackageExe = $null
if ($env:JAVA_HOME) {
    $Candidate = Join-Path $env:JAVA_HOME "bin\jpackage.exe"
    if (Test-Path $Candidate) {
        $JPackageExe = $Candidate
    }
}
if (-not $JPackageExe) {
    $Cmd = Get-Command jpackage -ErrorAction SilentlyContinue
    if ($Cmd) { $JPackageExe = $Cmd.Source }
}
if (-not $JPackageExe) {
    throw "jpackage.exe not found. Ensure JDK 21+ is installed and JAVA_HOME is set."
}

if (Test-Path $StagingDir) {
    Remove-Item -Path $StagingDir -Recurse -Force
}
New-Item -ItemType Directory -Path $StagingDir -Force | Out-Null
Copy-Item -Path $FatJar.FullName -Destination (Join-Path $StagingDir $FatJar.Name) -Force

$AppImageDir = Join-Path $OutputDir "GitPad"
if (Test-Path $AppImageDir) {
    Remove-Item -Path $AppImageDir -Recurse -Force
}
New-Item -ItemType Directory -Path $OutputDir -Force | Out-Null

$JPackageArgs = @(
    "--type", "app-image",
    "--name", "GitPad",
    "--app-version", "1.0.0",
    "--input", $StagingDir,
    "--main-jar", $FatJar.Name,
    "--dest", $OutputDir
)

if (Test-Path $IconPath) {
    Write-Host "Using icon: $IconPath" -ForegroundColor DarkGray
    $JPackageArgs += @("--icon", $IconPath)
} else {
    Write-Host "Icon not found at $IconPath - building with default executable icon." -ForegroundColor Yellow
}

try {
    & $JPackageExe @JPackageArgs
    if ($LASTEXITCODE -ne 0) { throw "jpackage failed with exit code $LASTEXITCODE" }
} finally {
    if (Test-Path $StagingDir) {
        Remove-Item -Path $StagingDir -Recurse -Force
    }
}

$ExePath = Join-Path $AppImageDir "GitPad.exe"
Write-Host ""
Write-Host "BUILD COMPLETE!" -ForegroundColor Green
Write-Host "Standalone Windows executable: $ExePath" -ForegroundColor Green
