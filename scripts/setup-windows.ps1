# Amar Trading OS - Automated Windows Setup Script
# Run from repository root: powershell -ExecutionPolicy Bypass -File .\scripts\setup-windows.ps1

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host " Amar Trading OS — Automated Windows Setup" -ForegroundColor White
Write-Host " Single-User Prop & Quant Trading Terminal" -ForegroundColor Gray
Write-Host " READ-ONLY MODE — LIVE EXECUTION DISABLED" -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Cyan

$ProjectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $ProjectRoot

# 1. Check prerequisites
Write-Host "[1/6] Checking system prerequisites..." -ForegroundColor Yellow

$Python = Get-Command python -ErrorAction SilentlyContinue
if (-not $Python) {
    Write-Error "Python 3.11+ is required but not found in PATH. Please install Python from https://www.python.org/"
    exit 1
}
Write-Host "  Found Python: $($Python.Source)" -ForegroundColor Green

$Node = Get-Command node -ErrorAction SilentlyContinue
if (-not $Node) {
    Write-Error "Node.js 18+ is required but not found in PATH. Please install Node from https://nodejs.org/"
    exit 1
}
Write-Host "  Found Node.js: $($Node.Source)" -ForegroundColor Green

# 2. Setup Python Virtual Environment
Write-Host "[2/6] Configuring Python virtual environment..." -ForegroundColor Yellow
if (-not (Test-Path "$ProjectRoot\venv")) {
    python -m venv "$ProjectRoot\venv"
}
$VenvPython = "$ProjectRoot\venv\Scripts\python.exe"
$VenvPip = "$ProjectRoot\venv\Scripts\pip.exe"

& $VenvPython -m pip install --upgrade pip --quiet
& $VenvPip install -r "$ProjectRoot\requirements.txt" --quiet
Write-Host "  Python dependencies installed successfully." -ForegroundColor Green

# 3. Environment Configuration
Write-Host "[3/6] Initializing configuration (.env)..." -ForegroundColor Yellow
if (-not (Test-Path "$ProjectRoot\.env")) {
    Copy-Item "$ProjectRoot\.env.example" "$ProjectRoot\.env"
    Write-Host "  Created .env from .env.example with safe defaults." -ForegroundColor Green
} else {
    Write-Host "  Existing .env preserved." -ForegroundColor Gray
}

# 4. Database Migrations
Write-Host "[4/6] Executing Alembic database migrations..." -ForegroundColor Yellow
$Alembic = "$ProjectRoot\venv\Scripts\alembic.exe"
& $Alembic upgrade head
Write-Host "  Database schema upgraded to HEAD." -ForegroundColor Green

# 5. Seed Demonstration Records
Write-Host "[5/6] Seeding baseline DEMO data..." -ForegroundColor Yellow
& $VenvPython "$ProjectRoot\database\seeds\seed_demo_data.py"

# 6. Install Dashboard Dependencies
Write-Host "[6/6] Installing Next.js frontend dependencies..." -ForegroundColor Yellow
Set-Location "$ProjectRoot\apps\dashboard"
npm install --quiet
Set-Location $ProjectRoot

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host " Amar Trading OS Setup Complete!" -ForegroundColor Green
Write-Host " Run the system with:" -ForegroundColor White
Write-Host "   powershell -ExecutionPolicy Bypass -File .\scripts\start-local.ps1" -ForegroundColor Yellow
Write-Host "==========================================================" -ForegroundColor Cyan

