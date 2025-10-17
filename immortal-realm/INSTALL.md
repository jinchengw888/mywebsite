# 🚀 仙灵纪元 - 快速安装指南

## 问题诊断

如果遇到"运行不了"的问题，通常是因为：
1. ❌ 依赖未安装
2. ❌ Docker 未启动
3. ❌ 环境变量未配置

## 解决方案（5步）

### 步骤 1: 安装后端依赖

```powershell
cd c:\Users\95150\OneDrive\桌面\mywebsite\immortal-realm\backend
npm install
```

**预期输出**: 看到 `added XXX packages` 表示成功

### 步骤 2: 安装前端依赖

```powershell
cd c:\Users\95150\OneDrive\桌面\mywebsite\immortal-realm\client
npm install
```

**预期输出**: 看到 `added XXX packages` 表示成功

### 步骤 3: 配置环境变量

```powershell
# 后端
cd c:\Users\95150\OneDrive\桌面\mywebsite\immortal-realm\backend
copy .env.example .env

# 前端
cd c:\Users\95150\OneDrive\桌面\mywebsite\immortal-realm\client
copy .env.example .env
```

### 步骤 4: 启动 Docker 服务

```powershell
cd c:\Users\95150\OneDrive\桌面\mywebsite\immortal-realm\backend
docker-compose up -d
```

**预期输出**:
```
Creating immortal-realm-mongo ... done
Creating immortal-realm-redis ... done
Creating immortal-realm-mongo-express ... done
```

**如果失败**: 请先启动 Docker Desktop

### 步骤 5: 初始化数据库

```powershell
cd c:\Users\95150\OneDrive\桌面\mywebsite\immortal-realm\backend
npm run seed
```

**预期输出**: 看到 `✅ 种子数据初始化完成`

---

## 启动服务

### 启动后端（终端 1）

```powershell
cd c:\Users\95150\OneDrive\桌面\mywebsite\immortal-realm\backend
npm run start:dev
```

**预期输出**:
```
[Nest] INFO  Application is running on: http://localhost:3000
```

### 启动前端（终端 2）

```powershell
cd c:\Users\95150\OneDrive\桌面\mywebsite\immortal-realm\client
npm run dev
```

**预期输出**:
```
  VITE v5.x.x  ready in XXX ms

  ➜  Local:   http://localhost:5173/
```

---

## 验证安装

### 1. 检查后端

打开浏览器访问:
- API: http://localhost:3000/api
- Swagger: http://localhost:3000/api-docs

### 2. 检查前端

打开浏览器访问:
- 前端: http://localhost:5173

应该看到登录页面

### 3. 测试登录

使用测试账号:
- 邮箱: `test@immortal.com`
- 密码: `Test123456`

---

## 常见问题

### Q1: npm install 失败

**解决方案**:
```powershell
# 清除缓存
npm cache clean --force

# 重新安装
npm install
```

### Q2: Docker 启动失败

**解决方案**:
1. 打开 Docker Desktop
2. 等待 Docker 完全启动
3. 重新运行 `docker-compose up -d`

### Q3: 端口被占用

**解决方案**:
```powershell
# 查看占用端口的进程
netstat -ano | findstr :3000
netstat -ano | findstr :5173

# 结束进程（替换 PID）
taskkill /PID <进程ID> /F
```

### Q4: MongoDB 连接失败

**解决方案**:
```powershell
# 检查 Docker 容器状态
docker ps

# 重启 MongoDB
docker-compose restart mongodb
```

---

## 一键复制命令

### 完整安装（复制到 PowerShell）

```powershell
# 后端
cd c:\Users\95150\OneDrive\桌面\mywebsite\immortal-realm\backend
npm install
copy .env.example .env -Force
docker-compose up -d
Start-Sleep -Seconds 10
npm run seed

# 前端
cd c:\Users\95150\OneDrive\桌面\mywebsite\immortal-realm\client
npm install
copy .env.example .env -Force

Write-Host "`n安装完成！" -ForegroundColor Green
Write-Host "`n下一步：" -ForegroundColor Yellow
Write-Host "1. 启动后端: cd backend; npm run start:dev" -ForegroundColor Gray
Write-Host "2. 启动前端: cd client; npm run dev" -ForegroundColor Gray
```

---

## 需要帮助？

查看详细文档:
- 后端文档: `backend/QUICKSTART.md`
- 前端文档: `client/CLIENT_QUICKSTART.md`
- 交付文档: `FINAL_HANDOFF.md`
