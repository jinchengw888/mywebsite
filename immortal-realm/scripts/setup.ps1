# 仙灵纪元 - 一键安装脚本
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  仙灵纪元 - 一键安装脚本" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$ROOT_DIR = Split-Path -Parent $PSScriptRoot
$BACKEND_DIR = Join-Path $ROOT_DIR "backend"
$CLIENT_DIR = Join-Path $ROOT_DIR "client"

# 检查 Node.js
Write-Host "[1/5] 检查 Node.js..." -ForegroundColor Yellow
$nodeVersion = node --version 2>$null
if ($nodeVersion) {
    Write-Host "Node.js 版本: $nodeVersion" -ForegroundColor Green
} else {
    Write-Host "未安装 Node.js，请先安装 Node.js 18+" -ForegroundColor Red
    exit 1
}

# 安装后端依赖
Write-Host "`n[2/6] 安装后端依赖..." -ForegroundColor Yellow
if (Test-Path $BACKEND_DIR) {
    Set-Location $BACKEND_DIR
    Write-Host "正在安装后端依赖，请稍候..." -ForegroundColor Gray
    npm install
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ 后端依赖安装成功" -ForegroundColor Green
    } else {
        Write-Host "❌ 后端依赖安装失败" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "❌ 后端目录不存在: $BACKEND_DIR" -ForegroundColor Red
    exit 1
}

# 安装前端依赖
Write-Host "`n[3/6] 安装前端依赖..." -ForegroundColor Yellow
if (Test-Path $CLIENT_DIR) {
    Set-Location $CLIENT_DIR
    Write-Host "正在安装前端依赖，请稍候..." -ForegroundColor Gray
    npm install
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ 前端依赖安装成功" -ForegroundColor Green
    } else {
        Write-Host "❌ 前端依赖安装失败" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "❌ 前端目录不存在: $CLIENT_DIR" -ForegroundColor Red
    exit 1
}

# 配置环境变量
Write-Host "`n[4/6] 配置环境变量..." -ForegroundColor Yellow
Set-Location $BACKEND_DIR
if (-not (Test-Path ".env")) {
    if (Test-Path ".env.example") {
        Copy-Item ".env.example" ".env"
        Write-Host "✅ 后端 .env 文件已创建" -ForegroundColor Green
    } else {
        Write-Host "⚠️  .env.example 不存在，跳过" -ForegroundColor Yellow
    }
} else {
    Write-Host "✅ 后端 .env 文件已存在" -ForegroundColor Green
}

Set-Location $CLIENT_DIR
if (-not (Test-Path ".env")) {
    if (Test-Path ".env.example") {
        Copy-Item ".env.example" ".env"
        Write-Host "✅ 前端 .env 文件已创建" -ForegroundColor Green
    } else {
        Write-Host "⚠️  .env.example 不存在，跳过" -ForegroundColor Yellow
    }
} else {
    Write-Host "✅ 前端 .env 文件已存在" -ForegroundColor Green
}

# 检查 Docker
Write-Host "`n[5/6] 检查 Docker..." -ForegroundColor Yellow
try {
    $dockerVersion = docker --version
    Write-Host "✅ Docker 版本: $dockerVersion" -ForegroundColor Green
    
    # 启动 Docker 服务
    Set-Location $BACKEND_DIR
    Write-Host "正在启动 MongoDB 和 Redis..." -ForegroundColor Gray
    docker-compose up -d
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Docker 服务已启动" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Docker 服务启动失败，请手动检查" -ForegroundColor Yellow
    }
} catch {
    Write-Host "⚠️  未安装 Docker，请先安装 Docker Desktop" -ForegroundColor Yellow
    Write-Host "   下载地址: https://www.docker.com/products/docker-desktop" -ForegroundColor Gray
}

# 初始化数据库
Write-Host "`n[6/6] 初始化数据库..." -ForegroundColor Yellow
Set-Location $BACKEND_DIR
Write-Host "正在初始化种子数据..." -ForegroundColor Gray
Start-Sleep -Seconds 5  # 等待 MongoDB 启动
npm run seed
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ 数据库初始化成功" -ForegroundColor Green
} else {
    Write-Host "⚠️  数据库初始化失败，请稍后手动运行: npm run seed" -ForegroundColor Yellow
}

# 完成
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  安装完成！" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "下一步操作：" -ForegroundColor Green
Write-Host ""
Write-Host "1. 启动后端服务：" -ForegroundColor Yellow
Write-Host "   cd backend" -ForegroundColor Gray
Write-Host "   npm run start:dev" -ForegroundColor Gray
Write-Host ""
Write-Host "2. 启动前端服务（新终端）：" -ForegroundColor Yellow
Write-Host "   cd client" -ForegroundColor Gray
Write-Host "   npm run dev" -ForegroundColor Gray
Write-Host ""
Write-Host "3. 访问应用：" -ForegroundColor Yellow
Write-Host "   前端: http://localhost:5173" -ForegroundColor Gray
Write-Host "   后端: http://localhost:3000/api" -ForegroundColor Gray
Write-Host "   Swagger: http://localhost:3000/api-docs" -ForegroundColor Gray
Write-Host ""
Write-Host "测试账号：" -ForegroundColor Cyan
Write-Host "   邮箱: test@immortal.com" -ForegroundColor Gray
Write-Host "   密码: Test123456" -ForegroundColor Gray
Write-Host ""

Set-Location $ROOT_DIR
