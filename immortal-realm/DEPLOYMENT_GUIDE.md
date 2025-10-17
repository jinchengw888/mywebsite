# 🚀 部署与验收指南

## 📋 前置要求

### 必需软件
- Node.js >= 18.0.0
- MongoDB >= 6.0
- Redis >= 7.0
- npm >= 9.0.0

### 检查环境
```bash
node --version
npm --version
mongod --version
redis-server --version
```

---

## 🔧 一键启动流程

### 步骤 1: 安装依赖

```bash
# 根目录安装
npm install

# 后端依赖
cd backend
npm install

# 前端依赖
cd ../client
npm install

# 返回根目录
cd ..
```

### 步骤 2: 生成占位资源

```bash
npm run generate:assets
```

这将在 `client/src/assets/` 下生成：
- ✅ 6个角色贴图 (SVG)
- ✅ 9个门派地图 (SVG)
- ✅ 4个武器贴图 (SVG)
- ✅ 10个怪物贴图 (SVG)
- ✅ 3个特效贴图 (SVG)

### 步骤 3: 启动数据库

```bash
# 启动 MongoDB (Windows)
# 已在运行: localhost:27017

# 启动 Redis (Windows)
# 已在运行: localhost:6379
```

### 步骤 4: 启动全栈服务

```bash
# 一条命令启动前后端
npm run dev:all
```

或分别启动：

```bash
# 终端 1: 后端
npm run server:dev

# 终端 2: 前端
npm run client:dev
```

### 步骤 5: 访问应用

- **前端**: http://localhost:5173
- **后端API**: http://localhost:3000/api
- **Swagger文档**: http://localhost:3000/api-docs

---

## ✅ 端到端验收清单

### 1. 用户注册与登录

**步骤**:
1. 访问 http://localhost:5173
2. 点击"注册"
3. 输入邮箱和密码
4. 注册成功后自动登录

**预期结果**:
- ✅ 注册成功
- ✅ 获得JWT token
- ✅ 跳转到角色创建页面

**API测试**:
```bash
# 注册
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@game.com","password":"Test123456"}'

# 登录
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@game.com","password":"Test123456"}'
```

---

### 2. 角色创建

**步骤**:
1. 选择种族 (凡民/上仙/地魔)
2. 选择性别 (男/女)
3. 选择门派 (9个之一)
4. 自定义外观 (发型、发色、脸型)
5. 输入角色名
6. 创建角色

**预期结果**:
- ✅ 角色创建成功
- ✅ 显示对应种族和门派的角色贴图
- ✅ 初始属性正确
- ✅ 获得初始装备和物品

**API测试**:
```bash
curl -X POST http://localhost:3000/api/character/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "name": "测试角色",
    "race": "mortal",
    "gender": "male",
    "sect": "jianxin",
    "appearance": {
      "hairStyle": 1,
      "hairColor": "#000000",
      "faceStyle": 1
    }
  }'
```

---

### 3. 进入地图

**步骤**:
1. 角色创建后进入门派地图
2. 看到角色站在地图中央
3. 点击地面任意位置
4. 角色移动到目标点

**预期结果**:
- ✅ 地图正确加载
- ✅ 角色贴图显示
- ✅ 武器挂在角色身上
- ✅ 点击移动流畅

**技术验证**:
- 地图使用 PixiJS 渲染
- A*寻路算法计算路径
- 每帧更新角色位置

---

### 4. 随机遭遇战斗

**步骤**:
1. 在地图上移动
2. 触发随机遭遇 (概率10%)
3. 进入战斗界面
4. 查看敌方怪物 (数量=队伍人数)
5. 进行回合制战斗

**预期结果**:
- ✅ 遭遇生成正确
- ✅ 怪物等级接近角色等级
- ✅ 战斗界面显示HP/MP/怒气条
- ✅ 前后排位置正确
- ✅ 阵型加成生效

**API测试**:
```bash
# 生成遭遇
curl -X POST http://localhost:3000/api/encounter/start \
  -H "Content-Type: application/json" \
  -d '{
    "playerLevel": 10,
    "partySize": 1
  }'
```

---

### 5. 使用药品

**步骤**:
1. 战斗中HP/MP降低
2. 点击背包
3. 使用红丹 (恢复HP)
4. 使用蓝丹 (恢复MP)
5. 使用黄丹 (增加怒气)

**预期结果**:
- ✅ 红丹恢复100 HP
- ✅ 蓝丹恢复50 MP
- ✅ 黄丹增加20怒气
- ✅ 物品数量减少
- ✅ 动画效果显示

---

### 6. 怒气与必杀技

**步骤**:
1. 战斗中怒气条逐渐增长
2. 造成伤害: 怒气+10%伤害值
3. 承受伤害: 怒气+8%伤害值
4. 怒气满100时必杀技按钮高亮
5. 点击释放门派必杀技

**预期结果**:
- ✅ 怒气条正确显示 (0-100)
- ✅ 怒气增长动画
- ✅ 必杀技按钮在100时可点击
- ✅ 释放后怒气归零
- ✅ 必杀技效果正确 (伤害/治疗/增益/减益)
- ✅ 特效动画播放

**门派必杀技验证**:
- 天玄宗: 雷神之怒 (全体250%法伤)
- 剑心派: 剑气风暴 (单体300%物伤)
- 灵音阁: 天籁之音 (全体治疗150%)
- 幽冥殿: 幽冥封印 (全体降攻防30%)
- 武当派: 太极归元 (全体恢复30% HP/MP)
- 少林寺: 金刚不坏 (全体防御+50%)
- 峨眉派: 佛光普照 (全体治疗200%+驱散)
- 唐门: 千机百炼 (全体180%伤害+中毒)
- 丐帮: 降龙十八掌 (全体220%伤害+击退)

---

### 7. 战斗结算

**步骤**:
1. 战斗胜利
2. 查看结算界面
3. 获得经验、金币、物品
4. 角色升级 (如果经验足够)
5. 每日任务进度+1

**预期结果**:
- ✅ 经验值增加
- ✅ 金币增加
- ✅ 物品添加到背包
- ✅ 升级时属性自动增长
- ✅ 每日任务计数+1

**API测试**:
```bash
# 添加野外击杀
curl -X POST http://localhost:3000/api/daily/add-kill \
  -H "Authorization: Bearer YOUR_TOKEN"

# 查看进度
curl http://localhost:3000/api/daily/progress \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

### 8. 降魔任务

**步骤**:
1. 打开降魔任务页面
2. 查看今日进度 (3轮×10场)
3. 开始第1轮战斗
4. 完成10场战斗
5. 领取第1轮奖励 (500经验+200金币)
6. 继续第2轮 (1000经验+400金币)
7. 完成第3轮 (2000经验+800金币)

**预期结果**:
- ✅ 进度正确显示
- ✅ 每轮固定3个怪物
- ✅ 经验金币翻倍
- ✅ 奖励物品发放
- ✅ 每日重置

**API测试**:
```bash
# 获取进度
curl http://localhost:3000/api/exorcism/progress \
  -H "Authorization: Bearer YOUR_TOKEN"

# 开始战斗
curl -X POST http://localhost:3000/api/exorcism/start \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"characterLevel": 10}'

# 完成战斗
curl -X POST http://localhost:3000/api/exorcism/complete \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"victory": true}'

# 领取奖励
curl -X POST http://localhost:3000/api/exorcism/claim-reward \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"round": 1}'
```

---

### 9. 装备系统

**步骤**:
1. 打开装备页面
2. 查看当前装备
3. 从背包选择武器
4. 穿戴武器
5. 查看属性变化
6. 观察角色身上武器外观改变

**预期结果**:
- ✅ 装备槽正确显示 (武器/帽/衣/裤/鞋)
- ✅ 穿戴后属性增加
- ✅ 武器外观实时更新
- ✅ 攻击动作对应武器类型
- ✅ 卸下装备回到背包

**API测试**:
```bash
# 穿戴装备
curl -X POST http://localhost:3000/api/equipment/equip \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "itemId": "sword_iron",
    "slot": "weapon"
  }'

# 卸下装备
curl -X DELETE http://localhost:3000/api/equipment/unequip/weapon \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

### 10. 武器挂点与特效

**步骤**:
1. 装备不同类型武器
2. 进入战斗
3. 观察武器挂在角色身上
4. 攻击时武器跟随动作
5. 查看对应特效

**预期结果**:
- ✅ 剑: 挂点-45°，斩击特效
- ✅ 枪: 挂点-30°，突刺特效
- ✅ 法杖: 挂点-60°，法术特效
- ✅ 刀: 挂点-50°，横扫特效
- ✅ 每帧更新挂点位置和角度

**技术验证**:
- 使用 PixiJS Container 作为挂点
- 根据 weapons.json 配置更新位置
- 攻击动画触发特效

---

## 🧪 集成测试

### 运行测试

```bash
# 后端集成测试
cd backend
npm run test

# 前端E2E测试
cd client
npm run test:e2e
```

### 测试覆盖

**后端**:
- ✅ ExorcismService - 降魔任务逻辑
- ✅ EncounterService - 遭遇生成
- ✅ EquipmentService - 装备穿戴
- ✅ DailyService - 每日任务
- ✅ LevelService - 等级经验

**前端**:
- ✅ 角色创建流程
- ✅ 战斗流程
- ✅ 降魔任务流程
- ✅ 装备穿戴流程

---

## 📊 性能指标

### 目标
- 页面加载: < 2秒
- API响应: < 200ms
- 战斗帧率: 60 FPS
- 地图移动: 流畅无卡顿

### 监控
```bash
# 后端性能
curl http://localhost:3000/api/health

# 数据库连接
curl http://localhost:3000/api/db-status

# Redis连接
curl http://localhost:3000/api/redis-status
```

---

## 🐛 常见问题

### 1. 后端启动失败

**问题**: MongoDB连接失败
**解决**:
```bash
# 检查MongoDB是否运行
netstat -ano | findstr :27017

# 启动MongoDB
mongod --dbpath C:\data\db
```

### 2. 前端无法连接后端

**问题**: CORS错误
**解决**: 检查 `backend/src/main.ts` 中的CORS配置
```typescript
app.enableCors({
  origin: 'http://localhost:5173',
  credentials: true,
});
```

### 3. 资源加载失败

**问题**: 找不到贴图
**解决**:
```bash
# 重新生成资源
npm run generate:assets
```

### 4. 怒气不增长

**问题**: 战斗中怒气条不变化
**解决**: 检查 `BattleService` 中的 `updateRage()` 方法

---

## 📝 验收检查表

### 核心功能
- [ ] 用户注册登录
- [ ] 角色创建 (种族/性别/门派/外观)
- [ ] 地图移动 (点击寻路)
- [ ] 随机遭遇
- [ ] 回合制战斗
- [ ] HP/MP/怒气系统
- [ ] 药品使用 (红/蓝/黄丹)
- [ ] 必杀技释放 (9种)
- [ ] 战斗特效 (slash/thrust/sweep)
- [ ] 经验升级
- [ ] 降魔任务 (3轮×10场)
- [ ] 每日任务 (50只)
- [ ] 装备系统
- [ ] 武器挂点显示
- [ ] 阵型系统 (9种)

### 数据完整性
- [ ] 9个门派数据
- [ ] 10种怪物
- [ ] 9种阵型
- [ ] 4类武器
- [ ] 占位资源齐全

### 性能
- [ ] 页面加载 < 2秒
- [ ] API响应 < 200ms
- [ ] 战斗流畅 60FPS
- [ ] 无内存泄漏

### 用户体验
- [ ] 界面美观
- [ ] 操作流畅
- [ ] 反馈及时
- [ ] 无明显bug

---

## 🎯 下一步

1. **优化UI/UX**
   - 美化界面
   - 添加音效
   - 改进动画

2. **添加更多内容**
   - 更多怪物
   - 更多装备
   - 更多技能

3. **社交功能**
   - 好友系统
   - 组队系统
   - 公会系统

4. **PVP系统**
   - 竞技场
   - 排行榜
   - 赛季奖励

---

**最后更新**: 2025-10-13
**版本**: 1.0.0-beta
**状态**: 可玩测试版
