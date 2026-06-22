#!/usr/bin/env powershell
# Vending Dashboard Launcher for PowerShell

Write-Host ""
Write-Host "╔════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║   VENDING DASHBOARD - IIEE PCSIR                          ║" -ForegroundColor Cyan
Write-Host "║   Starting Server...                                      ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

# Check if Python is installed
try {
    $pythonVersion = python --version 2>$null
    Write-Host "✅ Python found: $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Python is not installed or not in PATH" -ForegroundColor Red
    Write-Host "   Please install Python 3.7+ from https://www.python.org/" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""

# Get script directory
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $scriptDir

Write-Host "📂 Project directory: $scriptDir" -ForegroundColor Cyan
Write-Host ""

# Check required files
$requiredFiles = @("dashboard.html", "api_handler.py", "start_server.py")
$missingFiles = @()

foreach ($file in $requiredFiles) {
    if (Test-Path $file) {
        Write-Host "✅ $file exists" -ForegroundColor Green
    } else {
        Write-Host "❌ $file NOT FOUND" -ForegroundColor Red
        $missingFiles += $file
    }
}

if ($missingFiles.Count -gt 0) {
    Write-Host ""
    Write-Host "❌ ERROR: Missing files:" -ForegroundColor Red
    foreach ($file in $missingFiles) {
        Write-Host "   - $file" -ForegroundColor Red
    }
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""

# Check .env file
if (-not (Test-Path ".env")) {
    Write-Host "⚠️  WARNING: .env file not found!" -ForegroundColor Yellow
    Write-Host "   Using default configuration..." -ForegroundColor Yellow
    Write-Host ""
}

# Display information
Write-Host "╔════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║   🚀 SERVER STARTING...                                   ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

Write-Host "📊 DASHBOARD URL: " -NoNewline -ForegroundColor Cyan
Write-Host "http://localhost:8000/" -ForegroundColor Yellow

Write-Host "📊 DASHBOARD URL: " -NoNewline -ForegroundColor Cyan
Write-Host "http://localhost:8000/dashboard.html" -ForegroundColor Yellow

Write-Host "🔌 API HEALTH:   " -NoNewline -ForegroundColor Cyan
Write-Host "http://localhost:8000/api/health" -ForegroundColor Yellow

Write-Host ""
Write-Host "📝 Features:" -ForegroundColor Cyan
Write-Host "   ✅ Real-time dashboard with statistics" -ForegroundColor Green
Write-Host "   ✅ Product and inventory management" -ForegroundColor Green
Write-Host "   ✅ Supabase Cloud integration" -ForegroundColor Green
Write-Host "   ✅ IIEE PCSIR branding" -ForegroundColor Green
Write-Host "   ✅ Responsive design" -ForegroundColor Green

Write-Host ""
Write-Host "⚠️  Press Ctrl+C to stop the server" -ForegroundColor Yellow
Write-Host ""

# Start the server
python start_server.py
