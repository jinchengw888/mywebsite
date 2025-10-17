@echo off
chcp 65001 >nul
echo ========================================
echo   仙灵纪元 - 一键安装脚本
echo ========================================
echo.

echo [1/5] 安装后端依赖...
cd /d "%~dp0backend"
call npm install
if errorlevel 1 (
    echo 后端依赖安装失败
    pause
    exit /b 1
)
echo 后端依赖安装成功
echo.

echo [2/5] 安装前端依赖...
cd /d "%~dp0client"
call npm install
if errorlevel 1 (
    echo 前端依赖安装失败
    pause
    exit /b 1
)
echo 前端依赖安装成功
echo.

echo [3/5] 配置环境变量...
cd /d "%~dp0backend"
if not exist ".env" (
    if exist ".env.example" (
        copy ".env.example" ".env" >nul
        echo 后端 .env 文件已创建
    )
)

cd /d "%~dp0client"
if not exist ".env" (
    if exist ".env.example" (
        copy ".env.example" ".env" >nul
        echo 前端 .env 文件已创建
    )
)
echo.

echo [4/5] 启动 Docker 服务...
cd /d "%~dp0backend"
docker-compose up -d
if errorlevel 1 (
    echo Docker 启动失败，请确保 Docker Desktop 已运行
    echo 跳过此步骤...
)
echo.

echo [5/5] 等待 MongoDB 启动...
timeout /t 10 /nobreak >nul
echo.

echo 初始化数据库...
call npm run seed
echo.

echo ========================================
echo   安装完成！
echo ========================================
echo.
echo 下一步操作：
echo.
echo 1. 启动后端服务（新终端）：
echo    cd backend
echo    npm run start:dev
echo.
echo 2. 启动前端服务（新终端）：
echo    cd client
echo    npm run dev
echo.
echo 3. 访问应用：
echo    前端: http://localhost:5173
echo    后端: http://localhost:3000/api
echo    Swagger: http://localhost:3000/api-docs
echo.
echo 测试账号：
echo    邮箱: test@immortal.com
echo    密码: Test123456
echo.
pause
