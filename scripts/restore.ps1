# Amar Trading OS - Database Restore Script
# Run: powershell -ExecutionPolicy Bypass -File .\scripts\restore.ps1 -BackupFile .\backups\amar_backup_XXXX.db

param(
    [Parameter(Mandatory=$true)]
    [string]$BackupFile
)

$ProjectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $ProjectRoot

if (-not (Test-Path $BackupFile)) {
    Write-Error "Backup file '$BackupFile' does not exist."
    exit 1
}

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host " Amar Trading OS — Database Restoration" -ForegroundColor White
Write-Host "==========================================================" -ForegroundColor Cyan

$Confirmation = Read-Host "Restoring will replace the active database records. Continue? (y/N)"
if ($Confirmation -ne 'y' -and $Confirmation -ne 'Y') {
    Write-Host "Restoration cancelled by user." -ForegroundColor Yellow
    exit 0
}

# Stop active processes first to avoid lock
& "$ProjectRoot\scripts\stop-local.ps1"

if ($BackupFile.EndsWith(".sql")) {
    Write-Host "Restoring PostgreSQL database from: $BackupFile" -ForegroundColor Yellow
    $Psql = Get-Command pg_restore -ErrorAction SilentlyContinue
    if ($Psql) {
        & pg_restore -U postgres -d amar_trading_os -c $BackupFile
        Write-Host "PostgreSQL database successfully restored." -ForegroundColor Green
    } else {
        Write-Error "pg_restore executable not found in PATH."
    }
} else {
    $TargetDb = "$ProjectRoot\amar_trading_os.db"
    Copy-Item $BackupFile $TargetDb -Force
    Write-Host "SQLite database file restored to: $TargetDb" -ForegroundColor Green
}

Write-Host "Restoration complete. Run .\scripts\start-local.ps1 to start the application." -ForegroundColor Green

