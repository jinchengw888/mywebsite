# 🚀 运行指令

## 📦 初始化项目

### 1. 安装根目录依赖
```bash
cd c:\Users\95150\OneDrive\桌面\mywebsite\immortal-realm
npm install
```

### 2. 安装后端依赖
```bash
cd backend
npm install
cd ..
```

### 3. 安装前端依赖
```bash
cd client
npm install
cd ..
```

### 4. 生成占位资源
```bash
npm run generate:assets
```

---

## 🎮 启动服务

### 方式一：一键启动全栈（推荐）

```bash
npm run dev:all
```

这会同时启动：
- 后端服务 (http://localhost:3000)
- 前端服务 (http://localhost:5173)

### 方式二：分别启动

**终端 1 - 后端**:
```bash
npm run server:dev
```

**终端 2 - 前端**:
```bash
npm run client:dev
```

---

## 🔍 验证服务状态

### 检查后端
```bash
# 健康检查
curl http://localhost:3000/api/data/sects

# 应该返回9个门派数据
```

### 检查前端
访问浏览器：http://localhost:5173

---

## 🧪 测试流程

### 1. 注册新用户
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"player@game.com\",\"password\":\"Test123456\"}"
```

### 2. 登录获取Token
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"player@game.com\",\"password\":\"Test123456\"}"
```

保存返回的 `access_token`

### 3. 测试降魔任务
```bash
# 设置Token变量
$TOKEN = "YOUR_ACCESS_TOKEN_HERE"

# 获取进度
curl http://localhost:3000/api/exorcism/progress \
  -H "Authorization: Bearer $TOKEN"

# 开始战斗
curl -X POST http://localhost:3000/api/exorcism/start \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "{\"characterLevel\":10}"
```

### 4. 测试每日任务
```bash
# 获取进度
curl http://localhost:3000/api/daily/progress \
  -H "Authorization: Bearer $TOKEN"

# 添加击杀
curl -X POST http://localhost:3000/api/daily/add-kill \
  -H "Authorization: Bearer $TOKEN"
```

### 5. 测试遭遇系统
```bash
# 生成遭遇
curl -X POST http://localhost:3000/api/encounter/start \
  -H "Content-Type: application/json" \
  -d "{\"playerLevel\":10,\"partySize\":1}"
```

---

## 📋 端到端验收步骤

### Step 1: 用户注册登录
1. 打开 http://localhost:5173
2. 点击"注册"
3. 输入邮箱: `test@game.com`
4. 输入密码: `Test123456`
5. 注册成功后自动登录

✅ **预期**: 获得JWT token，跳转到城市页面

---

### Step 2: 访问降魔任务
1. 在城市页面点击"降魔任务"或直接访问 `/exorcism`
2. 查看今日进度 (0/3轮)
3. 点击"开始战斗"

✅ **预期**: 
- 显示进度卡片
- 3个轮次奖励展示
- 可以开始战斗

---

### Step 3: 完成降魔战斗
1. 进入战斗界面
2. 查看3个怪物
3. 进行回合制战斗
4. 战斗胜利后返回

✅ **预期**:
- 进度更新为 1/10
- 可以继续下一场
- 完成10场后可领取奖励

---

### Step 4: 领取轮次奖励
1. 完成第1轮10场战斗
2. 点击"领取奖励"
3. 查看获得的经验和金币

✅ **预期**:
- 获得 500经验 + 200金币
- 第1轮标记为已完成
- 可以开始第2轮

---

### Step 5: 访问每日任务
1. 访问 `/daily`
2. 查看击杀进度 (0/50)
3. 进行野外战斗
4. 每次胜利后进度+1

✅ **预期**:
- 进度条正确显示
- 达到50后可领取奖励
- 奖励包含经验、金币、物品

---

### Step 6: 测试怒气系统
1. 进入任意战斗
2. 观察怒气条 (0-100)
3. 造成/承受伤害时怒气增长
4. 怒气满100时必杀技按钮高亮
5. 点击释放必杀技

✅ **预期**:
- 怒气条动画流畅
- 必杀技按钮闪烁
- 释放后怒气归零
- 必杀技效果正确

---

## 🐛 故障排除

### 问题1: 后端启动失败
```bash
# 检查MongoDB
netstat -ano | findstr :27017

# 检查Redis
netstat -ano | findstr :6379

# 如果没有运行，启动它们
```

### 问题2: 前端无法连接后端
检查 `client/.env`:
```
VITE_API_BASE_URL=http://localhost:3000/api
```

### 问题3: 资源加载失败
```bash
# 重新生成资源
npm run generate:assets
```

### 问题4: 端口被占用
```bash
# 查找占用3000端口的进程
netstat -ano | findstr :3000

# 杀死进程
taskkill /F /PID <PID>
```

---

## 📊 性能监控

### 后端性能
```bash
# API响应时间
curl -w "@-" -o /dev/null -s http://localhost:3000/api/data/sects <<'EOF'
time_namelookup:  %{time_namelookup}\n
time_connect:  %{time_connect}\n
time_total:  %{time_total}\n
EOF
```

### 前端性能
打开浏览器开发者工具 > Performance
- 页面加载时间应 < 2秒
- 战斗帧率应 ≥ 60 FPS

---

## 🎯 快速验收清单

运行以下命令快速验证所有功能：

```bash
# 1. 检查服务
curl http://localhost:3000/api/data/sects
curl http://localhost:5173

# 2. 注册用户
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"test@game.com\",\"password\":\"Test123456\"}"

# 3. 登录
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"test@game.com\",\"password\":\"Test123456\"}"

# 4. 测试降魔（需要token）
curl http://localhost:3000/api/exorcism/progress \
  -H "Authorization: Bearer YOUR_TOKEN"

# 5. 测试每日任务
curl http://localhost:3000/api/daily/progress \
  -H "Authorization: Bearer YOUR_TOKEN"

# 6. 测试遭遇
curl -X POST http://localhost:3000/api/encounter/start \
  -H "Content-Type: application/json" \
  -d "{\"playerLevel\":10,\"partySize\":1}"
```

---

## 📝 开发命令

### 后端
```bash
cd backend

# 开发模式
npm run start:dev

# 生产构建
npm run build

# 运行测试
npm run test

# 查看日志
npm run start:dev | grep ERROR
```

### 前端
```bash
cd client

# 开发模式
npm run dev

# 生产构建
npm run build

# 预览构建
npm run preview

# 运行测试
npm run test
```

---

## 🔄 重置数据

### 清空MongoDB数据
```bash
# 连接MongoDB
mongo

# 切换数据库
use immortal_realm

# 删除所有集合
db.dropDatabase()
```

### 清空Redis缓存
```bash
redis-cli FLUSHALL
```

---

## 📦 生产部署

### 构建
```bash
npm run build:all
```

### 启动生产服务
```bash
# 后端
cd backend
npm run start:prod

# 前端（使用nginx或其他静态服务器）
cd client/dist
# 部署到静态服务器
```

---

**最后更新**: 2025-10-13
**版本**: 1.0.0
**状态**: 开发中
