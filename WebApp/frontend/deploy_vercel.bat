@echo off
title Deploy Frontend to Vercel
cd /d "%~dp0"
echo ============================================================
echo   🚀 Deploying BanglaLekha AI Frontend to Vercel
echo ============================================================
echo.
echo Make sure you have your Hugging Face Space URL ready!
echo Example: https://username-banglalekha-ai.hf.space
echo.
echo Running Vercel deployment...
call npx vercel --prod
pause
