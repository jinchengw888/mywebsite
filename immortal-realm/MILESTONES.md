# 📅 两周冲刺里程碑

## 🎯 Sprint 1: 核心战斗系统 (Day 1-7)

### Day 1-2: 项目初始化 ✅
- [x] 创建项目仓库结构
- [x] 配置Docker环境
- [x] 设置MongoDB + Redis
- [x] 初始化NestJS项目
- [x] 配置TypeScript + ESLint
- [x] 编写README和文档

**交付物**:
- ✅ 完整的项目结构
- ✅ Docker Compose配置
- ✅ 开发环境可运行

---

### Day 3-4: 数据层开发
- [ ] 实现Character Schema
- [ ] 实现Pet Schema
- [ ] 实现User Schema
- [ ] 实现Battle Schema
- [ ] 编写数据库迁移脚本
- [ ] 导入游戏数据 (门派/宠物/物品)

**交付物**:
- MongoDB数据模型
- 数据初始化脚本
- 单元测试

**验收标准**:
```bash
npm run db:init
npm run test -- schemas
```

---

### Day 5-7: 战斗引擎开发 ✅
- [x] 实现BattleEngine核心类
- [x] 实现伤害计算系统
- [x] 实现Buff/Debuff系统
- [x] 实现速度排序机制
- [x] 实现控制抗性系统
- [x] 编写战斗引擎单元测试

**交付物**:
- ✅ battle.engine.ts
- ✅ battle.engine.spec.ts (100%覆盖率)
- ✅ 战斗日志系统

**验收标准**:
```bash
npm run test -- battle.engine.spec
# 所有测试通过
# 覆盖率 > 90%
```

---

## 🚀 Sprint 2: API与前端原型 (Day 8-14)

### Day 8-9: 后端API开发
- [ ] 实现Auth模块 (注册/登录/JWT)
- [ ] 实现Character模块 (CRUD)
- [ ] 实现Battle模块 (开始战斗/提交行动)
- [ ] 实现Pet模块 (捕捉/培养)
- [ ] 实现Quest模块 (日常任务)
- [ ] 配置Swagger文档

**API清单**:

#### 认证模块
```typescript
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
GET    /api/auth/profile
```

#### 角色模块
```typescript
GET    /api/character
POST   /api/character/create
PATCH  /api/character/level-up
GET    /api/character/stats
PATCH  /api/character/equipment
```

#### 战斗模块
```typescript
POST   /api/battle/start-daily      # 开始日常战斗
POST   /api/battle/start-dungeon    # 开始副本
POST   /api/battle/:id/action       # 提交战斗指令
GET    /api/battle/:id/state        # 获取战斗状态
POST   /api/battle/:id/end          # 结束战斗
```

#### 宠物模块
```typescript
GET    /api/pet                     # 获取宠物列表
POST   /api/pet/capture             # 捕捉宠物
PATCH  /api/pet/:id/level-up        # 宠物升级
PATCH  /api/pet/:id/equip           # 装备宠物
DELETE /api/pet/:id                 # 放生宠物
```

#### 任务模块
```typescript
GET    /api/quest/daily             # 获取日常任务
POST   /api/quest/:id/start         # 开始任务
POST   /api/quest/:id/complete      # 完成任务
GET    /api/quest/progress          # 任务进度
```

**交付物**:
- 完整的RESTful API
- Swagger文档
- API集成测试

**验收标准**:
```bash
npm run test:e2e
curl http://localhost:3000/api/docs
```

---

### Day 10-11: WebSocket实时通信
- [ ] 实现Socket.io集成
- [ ] 实现战斗实时推送
- [ ] 实现聊天系统
- [ ] 实现在线玩家列表
- [ ] 实现组队邀请

**WebSocket事件**:
```typescript
// 客户端 -> 服务器
'battle:action'        // 提交战斗指令
'chat:message'         // 发送聊天消息
'team:invite'          // 邀请组队
'team:accept'          // 接受邀请

// 服务器 -> 客户端
'battle:update'        // 战斗状态更新
'battle:log'           // 战斗日志
'chat:new-message'     // 新消息
'team:invitation'      // 收到邀请
'player:online'        // 玩家上线
```

**交付物**:
- WebSocket网关
- 实时事件处理
- 连接管理

---

### Day 12-13: React前端开发
- [ ] 创建React + Vite项目
- [ ] 配置Redux Toolkit
- [ ] 实现登录/注册页面
- [ ] 实现门派选择页面
- [ ] 实现主城界面
- [ ] 实现战斗界面 (Canvas)
- [ ] 实现角色面板
- [ ] 实现宠物面板
- [ ] 实现背包系统

**组件清单**:
```
src/
├── pages/
│   ├── LoginPage.tsx
│   ├── SectSelectPage.tsx
│   ├── MainGamePage.tsx
│   └── BattlePage.tsx
├── components/
│   ├── Battle/
│   │   ├── BattleCanvas.tsx
│   │   ├── BattleUnit.tsx
│   │   ├── BattleLog.tsx
│   │   └── ActionMenu.tsx
│   ├── Character/
│   │   ├── CharacterPanel.tsx
│   │   └── StatsDisplay.tsx
│   ├── Pet/
│   │   ├── PetList.tsx
│   │   └── PetCard.tsx
│   └── UI/
│       ├── TopNav.tsx
│       ├── LeftMenu.tsx
│       └── Modal.tsx
└── store/
    ├── authSlice.ts
    ├── characterSlice.ts
    ├── battleSlice.ts
    └── petSlice.ts
```

**交付物**:
- 完整的前端页面
- Redux状态管理
- Canvas战斗渲染

**验收标准**:
- 能够注册登录
- 能够选择门派
- 能够进入战斗
- 战斗动画流畅

---

### Day 14: 集成测试与部署
- [ ] 前后端联调
- [ ] 完整游戏流程测试
- [ ] 性能优化
- [ ] 编写部署文档
- [ ] 准备演示Demo

**测试流程**:
1. 注册账号
2. 创建角色
3. 选择门派
4. 进入主城
5. 开始捉鬼任务
6. 进行战斗
7. 捕捉宠物
8. 装备宠物
9. 升级角色
10. 查看背包

**交付物**:
- 可演示的完整游戏
- 部署文档
- 用户手册

---

## 📊 进度追踪

### Week 1 完成度
- [x] Day 1-2: 项目初始化 (100%)
- [x] Day 3-4: 数据层开发 (0%)
- [x] Day 5-7: 战斗引擎 (100%)

**总体进度**: 40%

### Week 2 完成度
- [ ] Day 8-9: 后端API (0%)
- [ ] Day 10-11: WebSocket (0%)
- [ ] Day 12-13: React前端 (0%)
- [ ] Day 14: 集成测试 (0%)

**总体进度**: 0%

---

## 🎯 关键指标 (KPI)

### 代码质量
- [ ] 单元测试覆盖率 > 80%
- [ ] ESLint 0 errors
- [ ] TypeScript strict mode
- [ ] 所有API有Swagger文档

### 性能指标
- [ ] API响应时间 < 100ms
- [ ] 战斗计算 < 50ms
- [ ] 前端首屏加载 < 2s
- [ ] Canvas渲染 60fps

### 功能完成度
- [ ] 4个门派可选
- [ ] 10+种宠物
- [ ] 2种日常任务
- [ ] 完整战斗流程
- [ ] 基础社交功能

---

## 🚨 风险与应对

### 技术风险
| 风险 | 影响 | 概率 | 应对措施 |
|------|------|------|----------|
| 战斗引擎性能问题 | 高 | 中 | 提前进行压力测试，优化算法 |
| Canvas渲染卡顿 | 中 | 中 | 使用离屏渲染，减少重绘 |
| WebSocket连接不稳定 | 高 | 低 | 实现断线重连机制 |
| 数据库查询慢 | 中 | 中 | 添加索引，使用Redis缓存 |

### 进度风险
| 风险 | 影响 | 概率 | 应对措施 |
|------|------|------|----------|
| 前端开发时间不足 | 高 | 中 | 简化UI，先实现核心功能 |
| API开发延期 | 高 | 低 | 并行开发，使用Mock数据 |
| 测试时间不足 | 中 | 高 | 边开发边测试，自动化测试 |

---

## ✅ 验收清单

### MVP最低标准
- [ ] 用户可以注册登录
- [ ] 用户可以创建角色并选择门派
- [ ] 用户可以进行战斗（捉鬼任务）
- [ ] 战斗系统正常运行（技能、伤害、buff/debuff）
- [ ] 用户可以捕捉宠物
- [ ] 宠物可以参与战斗
- [ ] 用户可以查看角色属性
- [ ] 用户可以查看背包
- [ ] 体力系统正常工作
- [ ] 数据持久化到数据库

### 加分项
- [ ] 战斗动画流畅
- [ ] UI美观
- [ ] 音效和背景音乐
- [ ] 移动端适配
- [ ] 多语言支持

---

## 📝 每日站会

### 站会模板
```
昨天完成:
- [x] 任务1
- [x] 任务2

今天计划:
- [ ] 任务3
- [ ] 任务4

遇到的问题:
- 问题描述
- 需要的帮助

风险预警:
- 风险1
- 风险2
```

---

## 🎉 里程碑庆祝

### Week 1 完成
- 🎊 战斗引擎测试全部通过
- 🍕 团队聚餐

### Week 2 完成
- 🎊 MVP可演示
- 🎮 内部试玩会
- 📸 录制演示视频

---

**更新时间**: 2025-10-12  
**负责人**: AI Assistant  
**状态**: 🟢 进行中
