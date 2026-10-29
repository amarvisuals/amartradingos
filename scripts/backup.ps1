# Amar Trading OS - Database Backup Script
# Run: powershell -ExecutionPolicy Bypass -File .\scripts\backup.ps1

$ProjectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $ProjectRoot

$BackupDir = "$ProjectRoot\backups"
if (-not (Test-Path $BackupDir)) {
    New-Item -ItemType Directory -Path $BackupDir | Out-Null
}

$Timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$BackupTarget = "$BackupDir\amar_backup_$Timestamp.db"

Write-Host "Creating point-in-time database backup..." -ForegroundColor Yellow

# Check .env for database type
$EnvContent = Get-Content "$ProjectRoot\.env" -ErrorAction SilentlyContinue | Out-String
if ($EnvContent -match "postgresql") {
    # PostgreSQL pg_dump
    $SqlTarget = "$BackupDir\amar_backup_$Timestamp.sql"
    $Psql = Get-Command pg_dump -ErrorAction SilentlyContinue
    if ($Psql) {
        & pg_dump -U postgres -d amar_trading_os -F c -f $SqlTarget
        Write-Host "PostgreSQL backup created at: $SqlTarget" -ForegroundColor Green
    } else {
        Write-Warning "pg_dump not found in PATH. Ensure PostgreSQL client tools are installed."
    }
} else {
    # SQLite snapshot
    $DbSource = "$ProjectRoot\amar_trading_os.db"
    if (Test-Path $DbSource) {
        Copy-Item $DbSource $BackupTarget
        Write-Host "Point-in-time database snapshot created at:" -ForegroundColor Green
        Write-Host "  $BackupTarget" -ForegroundColor White
    } else {
        Write-Error "Database file '$DbSource' not found."
    }
}

