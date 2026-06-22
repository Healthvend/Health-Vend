@echo off
REM Unified Vending Dashboard - Windows Batch File
REM This file starts the AI Smart Vending Dashboard Server

echo.
echo ===============================================================
echo   AI SMART VENDING SYSTEM - UNIFIED DASHBOARD
echo ===============================================================
echo.
echo   Starting server...
echo.

python run_server.py

if %errorlevel% neq 0 (
    echo.
    echo Error: Python is not installed or not in PATH
    echo Please install Python 3 and try again
    pause
)
