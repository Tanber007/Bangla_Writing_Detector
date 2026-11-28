@echo off
title BanglaLekha AI - Master Launcher
echo ============================================================
echo   🚀 Launching BanglaLekha AI Multi-Model Vision Suite
echo ============================================================
echo.
echo [1/2] Starting Python Backend on http://127.0.0.1:8000 ...
start "BanglaLekha AI Backend" cmd /k "%~dp0run_backend.bat"

echo [2/2] Starting Vite Frontend on http://localhost:3000 ...
start "BanglaLekha AI Frontend" cmd /k "%~dp0run_frontend.bat"

echo.
echo Waiting 8 seconds for neural models to initialize...
timeout /t 8 >nul

echo Opening browser at http://localhost:3000 ...
start http://localhost:3000

echo.
echo All services launched! Keep the terminal windows open while testing.
