# 🎮 仙灵纪元 (Immortal Realm)

> 原创回合制MMORPG网页游戏

## 📋 项目概述

仙灵纪元是一款基于Web的回合制MMORPG游戏，采用现代化技术栈开发。游戏包含完整的战斗系统、宠物养成、任务系统、社交功能等核心玩法。

### 核心特性

- ⚔️ **回合制战斗系统** - 策略性战斗，技能、增益、减益、速度机制
- 🐾 **宠物系统** - 捕捉、培养、出战
- 📋 **任务系统** - 主线、日常、副本
- 🎒 **装备系统** - 强化、宝石镶嵌
- 👥 **社交系统** - 组队、好友、帮派
- ⚡ **体力系统** - 资源管理，防沉迷
- 💎 **经济系统** - 金币、仙玉双货币

## 🏗️ 技术架构

### 前端
- **框架**: React 18 + TypeScript
- **状态管理**: Redux Toolkit
- **渲染**: Canvas API (战斗场景)
- **UI库**: Ant Design / Material-UI
- **构建工具**: Vite

### 后端
- **框架**: NestJS + TypeScript
- **数据库**: MongoDB
- **缓存**: Redis
- **实时通信**: Socket.io
- **认证**: JWT

### DevOps
- **容器化**: Docker + Docker Compose
- **CI/CD**: GitHub Actions
- **部署**: Nginx + PM2

## 📦 项目结构

```
immortal-realm/
├── frontend/                 # 前端项目
│   ├── src/
│   │   ├── components/      # React组件
│   │   ├── pages/           # 页面
│   │   ├── store/           # Redux状态
│   │   ├── services/        # API服务
│   │   ├── engine/          # Canvas渲染引擎
│   │   └── utils/           # 工具函数
│   ├── public/              # 静态资源
│   └── package.json
│
├── backend/                  # 后端项目
│   ├── src/
│   │   ├── modules/         # 功能模块
│   │   │   ├── auth/        # 认证模块
│   │   │   ├── character/   # 角色模块
│   │   │   ├── battle/      # 战斗模块
│   │   │   ├── pet/         # 宠物模块
│   │   │   ├── quest/       # 任务模块
│   │   │   └── social/      # 社交模块
│   │   ├── schemas/         # MongoDB模型
│   │   ├── battle/          # 战斗引擎
│   │   └── common/          # 公共模块
│   ├── test/                # 测试文件
│   ├── docker-compose.yml   # Docker配置
│   └── package.json
│
├── data/                     # 游戏数据
│   ├── sects.json           # 门派数据
│   ├── pets.json            # 宠物数据
│   ├── items.json           # 物品数据
│   └── quests.json          # 任务数据
│
└── docs/                     # 文档
    ├── GDD.md               # 游戏设计文档
    ├── API.md               # API文档
    └── ARCHITECTURE.md      # 架构文档
```

## 🚀 快速开始

### 环境要求

- Node.js >= 18.0.0
- Docker >= 20.10.0
- Docker Compose >= 2.0.0
- npm >= 9.0.0

### 1. 克隆项目

```bash
git clone https://github.com/your-username/immortal-realm.git
cd immortal-realm
```

### 2. 启动后端服务

```bash
cd backend

# 复制环境变量
copy .env.example .env

# 安装依赖
npm install

# 启动Docker容器 (MongoDB + Redis + Mongo Express)
docker-compose up -d

# 等待数据库启动 (约10秒)
timeout /t 10

# 运行种子数据初始化
npm run seed

# 启动开发服务器
npm run start:dev
```

后端服务将在 `http://localhost:3000` 启动

**数据库管理界面**: `http://localhost:8081`
- 用户名: admin
- 密码: immortal2024

### 3. 启动前端服务

```bash
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

前端服务将在 `http://localhost:5173` 启动

### 4. 访问游戏

打开浏览器访问: `http://localhost:5173`

## 🧪 运行测试

### 后端测试

```bash
cd backend

# 单元测试
npm run test

# 测试覆盖率
npm run test:cov

# E2E测试
npm run test:e2e

# 战斗引擎测试
npm run test -- battle.engine.spec
```

## 🔐 认证系统

### JWT Token

- **Access Token**: 15分钟有效期
- **Refresh Token**: 7天有效期

### 使用方式

```bash
# 1. 登录获取token
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@immortal-realm.com","password":"Test123456!"}'

# 2. 使用token访问受保护接口
curl -X GET http://localhost:3000/api/character \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"

# 3. 刷新token
curl -X POST http://localhost:3000/api/auth/refresh \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## 🛡️ 安全特性

- ✅ **JWT认证**: Bearer Token
- ✅ **密码加密**: bcrypt + salt
- ✅ **速率限制**: 读30次/分钟，写10次/分钟
- ✅ **审计日志**: 所有写操作记录
- ✅ **CORS保护**: 配置白名单
- ✅ **Helmet安全头**: XSS、CSRF防护

### 前端测试

```bash
cd frontend

# 单元测试
npm run test

# E2E测试
npm run test:e2e
```

## 📚 API文档

启动后端服务后，访问 Swagger文档:

```
http://localhost:3000/api/docs
```

### 主要API端点

#### 认证
- `POST /api/auth/register` - 注册
- `POST /api/auth/login` - 登录
- `POST /api/auth/logout` - 登出

#### 角色
- `GET /api/character` - 获取角色信息
- `POST /api/character/create` - 创建角色
- `PATCH /api/character/level-up` - 升级

#### 战斗
- `POST /api/battle/start` - 开始战斗
- `POST /api/battle/action` - 提交行动
- `GET /api/battle/state` - 获取战斗状态

#### 宠物
- `GET /api/pet` - 获取宠物列表
- `POST /api/pet/capture` - 捕捉宠物
- `PATCH /api/pet/:id/level-up` - 宠物升级

#### 任务
- `GET /api/quest/daily` - 获取日常任务
- `POST /api/quest/:id/complete` - 完成任务

## 🎯 开发路线图

### ✅ Phase 1: 核心系统 (Week 1-2)
- [x] 项目架构搭建
- [x] 数据库设计
- [x] 战斗引擎开发
- [x] 基础API实现

### 🔄 Phase 2: 游戏功能 (Week 3-4)
- [ ] 角色系统完善
- [ ] 宠物系统实现
- [ ] 任务系统开发
- [ ] 装备系统实现

### 📅 Phase 3: 前端开发 (Week 5-6)
- [ ] React组件开发
- [ ] Canvas战斗场景
- [ ] 状态管理
- [ ] UI/UX优化

### 🎨 Phase 4: 美术资源 (Week 7-8)
- [ ] UI设计
- [ ] 角色立绘
- [ ] 宠物图标
- [ ] 技能特效

### 🧪 Phase 5: 测试优化 (Week 9-10)
- [ ] 单元测试
- [ ] 集成测试
- [ ] 性能优化
- [ ] Bug修复

### 🚀 Phase 6: 上线准备 (Week 11-12)
- [ ] 服务器部署
- [ ] CDN配置
- [ ] 监控告警
- [ ] 文档完善

## 📊 数据库设计

### 核心集合

#### characters (角色)
```javascript
{
  _id: ObjectId,
  name: String,
  userId: String,
  sect: String,
  level: Number,
  exp: Number,
  hp: Number,
  maxHp: Number,
  mp: Number,
  maxMp: Number,
  atk: Number,
  def: Number,
  matk: Number,
  mdef: Number,
  spd: Number,
  crit: Number,
  gold: Number,
  gems: Number,
  stamina: Number,
  equipment: Object,
  inventory: Array,
  pets: Array,
  createdAt: Date,
  updatedAt: Date
}
```

#### pets (宠物)
```javascript
{
  _id: ObjectId,
  ownerId: String,
  templateId: String,
  name: String,
  level: Number,
  exp: Number,
  hp: Number,
  maxHp: Number,
  atk: Number,
  def: Number,
  matk: Number,
  mdef: Number,
  spd: Number,
  aptitude: Object,
  skills: Array,
  rarity: String,
  type: String,
  createdAt: Date,
  updatedAt: Date
}
```

## 🔧 配置说明

### 环境变量

创建 `backend/.env` 文件:

```env
# 应用配置
NODE_ENV=development
PORT=3000

# 数据库
MONGODB_URI=mongodb://admin:immortal2024@localhost:27017/immortal_realm?authSource=admin

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=immortal2024

# JWT
JWT_SECRET=immortal-realm-secret-key-2024
JWT_EXPIRES_IN=7d

# 游戏配置
STAMINA_RECOVER_RATE=1  # 每分钟恢复1点体力
MAX_STAMINA=100
DAILY_RESET_HOUR=5      # 每天5点重置日常
```

## 🐛 常见问题

### 1. Docker容器启动失败

```bash
# 检查Docker服务
docker ps

# 查看日志
docker-compose logs

# 重启容器
docker-compose restart
```

### 2. MongoDB连接失败

```bash
# 检查MongoDB状态
docker-compose ps mongodb

# 进入MongoDB容器
docker exec -it immortal-realm-mongo mongosh

# 测试连接
use immortal_realm
db.stats()
```

### 3. 端口被占用

```bash
# Windows查看端口占用
netstat -ano | findstr :3000

# 修改端口
# 编辑 backend/.env 中的 PORT 变量
```

## 📖 开发指南

### 添加新门派

1. 在 `data/sects.json` 添加门派数据
2. 更新 `backend/src/modules/character/character.service.ts`
3. 添加门派技能到技能表
4. 更新前端门派选择UI

### 添加新宠物

1. 在 `data/pets.json` 添加宠物数据
2. 设计宠物技能
3. 添加宠物图标资源
4. 更新捕捉概率配置

### 添加新技能

1. 定义技能数据结构
2. 在战斗引擎中实现技能逻辑
3. 添加技能特效动画
4. 编写单元测试

## 🤝 贡献指南

欢迎贡献代码！请遵循以下步骤:

1. Fork 项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

### 代码规范

- 使用 ESLint + Prettier
- 遵循 TypeScript 最佳实践
- 编写单元测试
- 添加必要的注释

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

## 👥 团队

- **项目负责人**: Your Name
- **后端开发**: AI Assistant
- **前端开发**: AI Assistant
- **游戏策划**: AI Assistant

## 📞 联系方式

- 项目主页: https://github.com/your-username/immortal-realm
- 问题反馈: https://github.com/your-username/immortal-realm/issues
- 邮箱: your-email@example.com

## 🙏 致谢

感谢所有为这个项目做出贡献的开发者！

---

**⚡ 开始你的仙灵之旅吧！**
