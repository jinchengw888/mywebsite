@echo off
echo Installing missing dependencies...
echo.

cd /d "%~dp0backend"
call npm install @nestjs/swagger@7.4.2 swagger-ui-express helmet @nestjs/throttler --save --legacy-peer-deps

echo.
echo Dependencies installed!
echo Please restart the backend server.
pause
