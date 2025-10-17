# 🚀 仙灵纪元 - 5步快速启动

## 前置要求

- Node.js >= 18.0.0
- Docker Desktop (已安装并运行)
- npm >= 9.0.0

---

## 🎯 5步启动

### Step 1: 进入后端目录
```bash
cd immortal-realm/backend
```

### Step 2: 复制环境变量
```bash
# Windows
copy .env.example .env

# Linux/Mac
cp .env.example .env
```

### Step 3: 启动Docker服务
```bash
docker-compose up -d
```

等待约10秒，让MongoDB和Redis完全启动。

### Step 4: 安装依赖并初始化数据
```bash
# 安装依赖
npm install

# 初始化数据库
npm run seed
```

### Step 5: 启动开发服务器
```bash
npm run start:dev
```

---

## ✅ 验证

### 1. 检查服务状态

访问以下地址：

- **API服务**: http://localhost:3000/api
- **Swagger文档**: http://localhost:3000/api-docs
- **Mongo Express**: http://localhost:8081
  - 用户名: `admin`
  - 密码: `immortal2024`

### 2. 测试登录

使用Postman或curl测试：

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"test@immortal-realm.com\",\"password\":\"Test123456!\"}"
```

应该返回包含`access_token`的JSON。

### 3. 测试战斗模拟

```bash
# 先登录获取token
export TOKEN="your_access_token_here"

# 测试战斗模拟
curl -X POST http://localhost:3000/api/battle/simulate \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d @docs/BATTLE_SIMULATE_EXAMPLE.md
```

---

## 📋 测试账号

### 测试玩家
- **邮箱**: test@immortal-realm.com
- **密码**: Test123456!
- **角色**: 测试仙灵 (Lv.10 天玄宗)
- **宠物**: 小灵狐 (Lv.10)

### 管理员
- **邮箱**: admin@immortal-realm.com
- **密码**: Admin123456!

---

## 🔧 常见问题

### Q1: Docker启动失败
```bash
# 检查Docker是否运行
docker ps

# 查看日志
docker-compose logs

# 重启
docker-compose restart
```

### Q2: 端口被占用
```bash
# Windows查看端口
netstat -ano | findstr :3000

# 修改端口：编辑 .env 文件中的 PORT 变量
```

### Q3: MongoDB连接失败
```bash
# 等待更长时间（30秒）
timeout /t 30

# 或手动检查
docker exec -it immortal-realm-mongo mongosh
```

### Q4: npm install 失败
```bash
# 清理缓存
npm cache clean --force

# 删除node_modules重新安装
rm -rf node_modules
npm install
```

---

## 📚 下一步

1. **查看API文档**: http://localhost:3000/api-docs
2. **导入Postman集合**: `postman_collection.json`
3. **阅读完整文档**: `README.md`
4. **查看交付清单**: `DAY5-7_DELIVERY.md`

---

## 🎮 开始游戏开发！

现在你已经成功启动了仙灵纪元后端服务！

接下来可以：
- 使用Swagger测试API
- 查看Mongo Express中的数据
- 开始前端开发
- 完善游戏功能

祝开发愉快！🚀
