# Amar Trading OS - Graceful Shutdown Script
# Run: powershell -ExecutionPolicy Bypass -File .\scripts\stop-local.ps1

$ProjectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $ProjectRoot

Write-Host "Shutting down Amar Trading OS processes..." -ForegroundColor Yellow

# Stop Backend
if (Test-Path "$ProjectRoot\.backend.pid") {
    $BackendId = Get-Content "$ProjectRoot\.backend.pid"
    Stop-Process -Id $BackendId -Force -ErrorAction SilentlyContinue
    Remove-Item "$ProjectRoot\.backend.pid" -Force -ErrorAction SilentlyContinue
    Write-Host "  Backend process (PID $BackendId) terminated." -ForegroundColor Green
}

# Stop Frontend
if (Test-Path "$ProjectRoot\.frontend.pid") {
    $FrontendId = Get-Content "$ProjectRoot\.frontend.pid"
    Stop-Process -Id $FrontendId -Force -ErrorAction SilentlyContinue
    Remove-Item "$ProjectRoot\.frontend.pid" -Force -ErrorAction SilentlyContinue
    Write-Host "  Frontend process (PID $FrontendId) terminated." -ForegroundColor Green
}

# Cleanup port listeners if any left
Get-NetTCPConnection -LocalPort 8000, 3000 -ErrorAction SilentlyContinue | ForEach-Object {
    Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue
}

Write-Host "Amar Trading OS is completely stopped." -ForegroundColor Green

