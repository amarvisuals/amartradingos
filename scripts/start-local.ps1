# Amar Trading OS - Local Startup Script
# Run: powershell -ExecutionPolicy Bypass -File .\scripts\start-local.ps1

$ProjectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $ProjectRoot

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host " Launching Amar Trading OS..." -ForegroundColor White
Write-Host " Mode: READ-ONLY MODE - LIVE EXECUTION DISABLED" -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Cyan

$VenvPython = "$ProjectRoot\venv\Scripts\python.exe"

# 0. Sync Fleet Telemetry into Amar Trading OS DB
Write-Host "[0/3] Synchronizing 6-Account Fleet Telemetry..." -ForegroundColor Yellow
& $VenvPython "$ProjectRoot\scripts\sync_fleet_to_amar_os.py"

# 1. Start Backend in separate process
Write-Host "[1/3] Starting FastAPI Backend on http://127.0.0.1:8000..." -ForegroundColor Yellow
$BackendProcess = Start-Process -FilePath $VenvPython `
    -ArgumentList "-m", "uvicorn", "services.api.main:app", "--host", "127.0.0.1", "--port", "8000" `
    -WorkingDirectory $ProjectRoot `
    -RedirectStandardOutput "$ProjectRoot\backend.log" `
    -RedirectStandardError "$ProjectRoot\backend_err.log" `
    -PassThru -WindowStyle Hidden
$BackendProcess.Id | Out-File -FilePath "$ProjectRoot\.backend.pid" -Encoding ascii

Start-Sleep -Seconds 3

# 2. Start Frontend in separate process
Write-Host "[2/2] Starting Next.js Terminal on http://127.0.0.1:3000..." -ForegroundColor Yellow
$FrontendProcess = Start-Process -FilePath "cmd.exe" `
    -ArgumentList "/c", "npm", "run", "dev" `
    -WorkingDirectory "$ProjectRoot\apps\dashboard" `
    -PassThru -WindowStyle Hidden
$FrontendProcess.Id | Out-File -FilePath "$ProjectRoot\.frontend.pid" -Encoding ascii
Set-Location $ProjectRoot

Start-Sleep -Seconds 4

Write-Host "==========================================================" -ForegroundColor Green
Write-Host " Amar Trading OS is live!" -ForegroundColor White
Write-Host " Open your browser: http://127.0.0.1:3000" -ForegroundColor Cyan
Write-Host " API Docs:          http://127.0.0.1:8000/docs" -ForegroundColor Gray
Write-Host " Health Check:      http://127.0.0.1:8000/health" -ForegroundColor Gray
Write-Host " To shutdown cleanly:" -ForegroundColor Yellow
Write-Host "   powershell -ExecutionPolicy Bypass -File .\scripts\stop-local.ps1" -ForegroundColor Yellow
Write-Host "==========================================================" -ForegroundColor Green
