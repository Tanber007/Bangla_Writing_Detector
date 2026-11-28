@echo off
title BanglaLekha AI - Frontend App (Vite React)
cd /d "%~dp0frontend"
echo ============================================================
echo   BanglaLekha AI - Single-Page Frontend (Port 3000)
echo ============================================================
echo Starting Vite dev server...
call npm.cmd run dev
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo Frontend encountered an error.
    pause
)
