@echo off
REM Vending Dashboard Launcher for Windows

echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║   VENDING DASHBOARD - IIEE PCSIR                          ║
echo ║   Starting Server...                                      ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

REM Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Python is not installed or not in PATH
    echo    Please install Python 3.7+ from https://www.python.org/
    pause
    exit /b 1
)

echo ✅ Python found
echo.

REM Get the directory of this script
setlocal enabledelayedexpansion
set "SCRIPT_DIR=%~dp0"
cd /d "%SCRIPT_DIR%"

echo 📂 Project directory: %SCRIPT_DIR%
echo.

REM Check if required files exist
if not exist "dashboard.html" (
    echo ❌ ERROR: dashboard.html not found!
    echo    Please ensure all files are in place.
    pause
    exit /b 1
)

if not exist "api_handler.py" (
    echo ❌ ERROR: api_handler.py not found!
    pause
    exit /b 1
)

if not exist "start_server.py" (
    echo ❌ ERROR: start_server.py not found!
    pause
    exit /b 1
)

echo ✅ All required files found
echo.

REM Check if .env exists, if not warn user
if not exist ".env" (
    echo ⚠️  WARNING: .env file not found!
    echo    Using default configuration...
    echo.
)

REM Display access information
echo ╔════════════════════════════════════════════════════════════╗
echo ║   🚀 SERVER STARTING...                                   ║
echo ╚════════════════════════════════════════════════════════════╝
echo.
echo 📊 DASHBOARD URL: http://localhost:8000/
echo 📊 DASHBOARD URL: http://localhost:8000/dashboard.html
echo 🔌 API HEALTH:   http://localhost:8000/api/health
echo.
echo 📝 Features:
echo    ✅ Real-time dashboard with statistics
echo    ✅ Product and inventory management
echo    ✅ Supabase Cloud integration
echo    ✅ IIEE PCSIR branding
echo    ✅ Responsive design
echo.
echo ⚠️  Press Ctrl+C to stop the server
echo.

REM Start the server
python start_server.py

REM If server crashes, pause to show the error
if %errorlevel% neq 0 (
    echo.
    echo ❌ Server error detected!
    echo    Check the error message above.
    pause
)
