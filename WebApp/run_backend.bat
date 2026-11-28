@echo off
title BanglaLekha AI - Backend Server (FastAPI)
cd /d "%~dp0backend"
echo ============================================================
echo   BanglaLekha AI - Multi-Model Vision Backend (Port 8000)
echo ============================================================

if exist venv\Scripts\activate.bat (
    echo Activating Python virtual environment...
    call venv\Scripts\activate.bat
)

echo Starting FastAPI server with 4 Vision Models...
python app.py
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo Backend encountered an error.
    pause
)
