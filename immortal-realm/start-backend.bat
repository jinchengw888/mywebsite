@echo off
echo Starting Immortal Realm Backend...
echo.
cd /d "%~dp0backend"
call npm run start:dev
pause
