@echo off
title Amar Trading OS - Fleet Command Terminal
color 0b
echo ===============================================================================
echo                AMAR TRADING OS - PROP FLEET COMMAND TERMINAL
echo ===============================================================================
echo.
cd /d "C:\Users\HP\.gemini\antigravity\scratch\amar-trading-os"

echo [1/3] Syncing 6-Account Fleet Telemetry...
call ".\venv\Scripts\python.exe" "scripts\sync_fleet_to_amar_os.py"

echo.
echo [2/3] Launching FastAPI Backend & Next.js Terminal via PowerShell...
powershell -ExecutionPolicy Bypass -File ".\scripts\start-local.ps1"

echo.
echo [3/3] Opening browser at http://127.0.0.1:3000 ...
timeout /t 3 /nobreak >nul
start http://127.0.0.1:3000

echo.
echo ===============================================================================
echo Amar Trading OS is running in background.
echo Access URL: http://127.0.0.1:3000
echo Fleet View: Click 'Fleet Command (6 Bots)' in the sidebar!
echo.
echo To stop: run 'powershell -ExecutionPolicy Bypass -File .\scripts\stop-local.ps1'
echo ===============================================================================
pause
