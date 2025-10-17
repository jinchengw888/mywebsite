@echo off
echo ========================================
echo   Immortal Realm - Setup Script
echo ========================================
echo.

echo [1/5] Installing backend dependencies...
cd /d "%~dp0backend"
call npm install
if errorlevel 1 (
    echo ERROR: Backend installation failed
    pause
    exit /b 1
)
echo SUCCESS: Backend dependencies installed
echo.

echo [2/5] Installing frontend dependencies...
cd /d "%~dp0client"
call npm install
if errorlevel 1 (
    echo ERROR: Frontend installation failed
    pause
    exit /b 1
)
echo SUCCESS: Frontend dependencies installed
echo.

echo [3/5] Configuring environment files...
cd /d "%~dp0backend"
if not exist ".env" (
    if exist ".env.example" (
        copy ".env.example" ".env" >nul
        echo Backend .env created
    )
)

cd /d "%~dp0client"
if not exist ".env" (
    if exist ".env.example" (
        copy ".env.example" ".env" >nul
        echo Frontend .env created
    )
)
echo.

echo [4/5] Starting Docker services...
cd /d "%~dp0backend"
docker-compose up -d
if errorlevel 1 (
    echo WARNING: Docker failed. Make sure Docker Desktop is running
    echo Skipping this step...
)
echo.

echo [5/5] Waiting for MongoDB to start...
timeout /t 10 /nobreak >nul
echo.

echo Initializing database...
call npm run seed
echo.

echo ========================================
echo   Setup Complete!
echo ========================================
echo.
echo Next steps:
echo.
echo 1. Start backend (new terminal):
echo    cd backend
echo    npm run start:dev
echo.
echo 2. Start frontend (new terminal):
echo    cd client
echo    npm run dev
echo.
echo 3. Open in browser:
echo    Frontend: http://localhost:5173
echo    Backend: http://localhost:3000/api
echo    Swagger: http://localhost:3000/api-docs
echo.
echo Test account:
echo    Email: test@immortal.com
echo    Password: Test123456
echo.
pause
