@echo off
title Push Bangla_Writing_Detector to GitHub
cd /d "%~dp0"
echo ============================================================
echo   🚀 Pushing BanglaLekha AI Suite to GitHub
echo ============================================================
echo.
echo Remote: https://github.com/Tanber007/Bangla_Writing_Detector.git
echo Branch: main
echo.
git push -u origin main
echo.
if %ERRORLEVEL% EQU 0 (
    echo 🎉 Successfully pushed to GitHub!
) else (
    echo ⚠️ If prompted, please sign in with your GitHub browser window or Personal Access Token.
)
pause
