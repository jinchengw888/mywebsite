@echo off
echo Starting Immortal Realm Frontend...
echo.
cd /d "%~dp0client"
call npm run dev
pause
