# 🎮 仙灵纪元 - 完整使用指南

## 📋 目录
1. [快速开始](#快速开始)
2. [系统使用说明](#系统使用说明)
3. [API调用示例](#api调用示例)
4. [游戏玩法指南](#游戏玩法指南)
5. [常见问题](#常见问题)

---

## 🚀 快速开始

### 第一步：环境准备

#### 1. 检查必需软件
```bash
# Node.js (>= 18.0.0)
node --version

# Docker (>= 20.10.0)
docker --version

# Docker Compose (>= 2.0.0)
docker-compose --version
```

#### 2. 安装依赖

**后端依赖**
```bash
cd backend
npm install
```

**前端依赖**
```bash
cd client
npm install
```

---

### 第二步：启动服务

#### 1. 启动数据库（MongoDB + Redis）
```bash
cd backend
docker-compose up -d
```

等待约10秒，确保数据库启动完成。

#### 2. 启动后端服务
```bash
# 在 backend 目录下
npm run start:dev
```

看到以下输出表示启动成功：
```
[Nest] Application successfully started
[Nest] Listening on port 3000
```

#### 3. 启动前端服务
```bash
# 在 client 目录下
npm run dev
```

看到以下输出表示启动成功：
```
VITE ready in 500ms
Local: http://localhost:5173/
```

---

### 第三步：访问游戏

打开浏览器访问：
- **前端界面**: http://localhost:5173
- **后端API**: http://localhost:3000
- **API文档**: http://localhost:3000/api/docs

---

## 🎯 系统使用说明

### 1️⃣ 等级系统

#### 获取角色等级信息
```bash
curl -X GET http://localhost:3000/api/level/{characterId} \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### 添加经验值
```bash
curl -X POST http://localhost:3000/api/level/{characterId}/add-exp \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "exp": 1000,
    "reason": "完成任务"
  }'
```

**响应示例**：
```json
{
  "success": true,
  "message": "恭喜升级！等级提升 2 级",
  "data": {
    "character": {
      "level": 5,
      "exp": 5000,
      "skillPoints": 7
    },
    "leveledUp": true,
    "levelsGained": 2,
    "rewards": {
      "exp": 1000,
      "coins": 1200,
      "gems": 0,
      "skillPoints": 2
    }
  }
}
```

#### 查看等级排行榜
```bash
curl -X GET http://localhost:3000/api/level/leaderboard/100 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

### 2️⃣ 技能系统

#### 查看可学习的技能
```bash
curl -X GET http://localhost:3000/api/skill/{characterId}/available \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**响应示例**：
```json
{
  "success": true,
  "data": {
    "skills": [
      {
        "id": "tianxuan_thunder_strike",
        "name": "雷霆一击",
        "description": "召唤雷电攻击单个敌人",
        "level": 1,
        "skillPointCost": 0,
        "mpCost": 20
      },
      {
        "id": "tianxuan_chain_lightning",
        "name": "连锁闪电",
        "description": "释放连锁闪电攻击随机2-3个敌人",
        "level": 15,
        "skillPointCost": 3,
        "mpCost": 40
      }
    ],
    "total": 2
  }
}
```

#### 学习技能
```bash
curl -X POST http://localhost:3000/api/skill/{characterId}/learn \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "skillId": "tianxuan_thunder_strike"
  }'
```

#### 重置技能（消耗100仙玉）
```bash
curl -X POST http://localhost:3000/api/skill/{characterId}/reset \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

### 3️⃣ 商店系统

#### 查看商店商品
```bash
# 普通商店
curl -X GET http://localhost:3000/api/shop/{characterId}/general \
  -H "Authorization: Bearer YOUR_TOKEN"

# 装备商店
curl -X GET http://localhost:3000/api/shop/{characterId}/equipment \
  -H "Authorization: Bearer YOUR_TOKEN"

# 宝石商店
curl -X GET http://localhost:3000/api/shop/{characterId}/gem \
  -H "Authorization: Bearer YOUR_TOKEN"

# 特殊商店（仙玉）
curl -X GET http://localhost:3000/api/shop/{characterId}/special \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### 购买商品
```bash
# 购买5个小型生命药水
curl -X POST http://localhost:3000/api/shop/{characterId}/buy \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "shopType": "general",
    "itemId": "hp_potion_small",
    "quantity": 5
  }'
```

**响应示例**：
```json
{
  "success": true,
  "message": "购买成功",
  "data": {
    "item": {
      "id": "hp_potion_small",
      "name": "小型生命药水",
      "price": { "coins": 100 }
    },
    "totalCost": { "coins": 500 },
    "character": {
      "coins": 9500,
      "gems": 100
    }
  }
}
```

#### 出售物品
```bash
curl -X POST http://localhost:3000/api/shop/{characterId}/sell \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "itemId": "hp_potion_small",
    "quantity": 2
  }'
```

---

### 4️⃣ 社交系统

#### 好友系统

**发送好友请求**
```bash
curl -X POST http://localhost:3000/api/social/friend/request \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "fromId": "your_character_id",
    "toName": "TargetPlayerName"
  }'
```

**查看好友列表**
```bash
curl -X GET http://localhost:3000/api/social/friend/{characterId} \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**接受好友请求**
```bash
curl -X POST http://localhost:3000/api/social/friend/accept/{requestId} \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### 组队系统

**创建队伍**
```bash
curl -X POST http://localhost:3000/api/social/team/create \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "leaderId": "your_character_id"
  }'
```

**邀请队友**
```bash
curl -X POST http://localhost:3000/api/social/team/{teamId}/invite \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "targetId": "friend_character_id"
  }'
```

#### 公会系统

**创建公会（消耗10000金币）**
```bash
curl -X POST http://localhost:3000/api/social/guild/create \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "leaderId": "your_character_id",
    "guildName": "仙灵阁"
  }'
```

**查看公会列表**
```bash
curl -X GET http://localhost:3000/api/social/guild/list/all \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 🎮 游戏玩法指南

### 新手入门流程

#### 1. 注册账号
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "player@game.com",
    "password": "Game123456!",
    "username": "MyCharacter"
  }'
```

#### 2. 登录获取Token
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "player@game.com",
    "password": "Game123456!"
  }'
```

保存返回的 `accessToken`：
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "user_id",
    "email": "player@game.com"
  }
}
```

#### 3. 创建角色
```bash
curl -X POST http://localhost:3000/api/character/create \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "仙灵剑客",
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

#### 4. 开始游戏

**购买装备**
```bash
# 购买铁剑
curl -X POST http://localhost:3000/api/shop/{characterId}/buy \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "shopType": "equipment",
    "itemId": "iron_sword",
    "quantity": 1
  }'

# 购买药水
curl -X POST http://localhost:3000/api/shop/{characterId}/buy \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "shopType": "general",
    "itemId": "hp_potion_small",
    "quantity": 10
  }'
```

**学习技能**
```bash
# 学习第一个技能
curl -X POST http://localhost:3000/api/skill/{characterId}/learn \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "skillId": "jianxin_sword_slash"
  }'
```

---

### 进阶玩法

#### 1. 升级冲刺
```bash
# 完成任务获得经验
curl -X POST http://localhost:3000/api/level/{characterId}/add-exp \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "exp": 5000,
    "reason": "完成主线任务"
  }'
```

#### 2. 装备强化
```bash
# 强化武器
curl -X POST http://localhost:3000/api/equipment/{characterId}/enhance \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "equipmentId": "weapon_id"
  }'
```

#### 3. 组队打副本
```bash
# 1. 创建队伍
curl -X POST http://localhost:3000/api/social/team/create \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"leaderId": "your_id"}'

# 2. 邀请队友
curl -X POST http://localhost:3000/api/social/team/{teamId}/invite \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"targetId": "friend_id"}'

# 3. 开始副本战斗
curl -X POST http://localhost:3000/api/battle/start \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "dungeon",
    "dungeonId": "dungeon_1"
  }'
```

---

## 💡 使用技巧

### 1. 快速升级
- 完成日常任务（每日经验）
- 参与降魔任务（高经验奖励）
- 组队打副本（经验加成）
- 使用经验卷轴（特殊商店购买）

### 2. 金币获取
- 出售多余物品
- 完成任务奖励
- 升级奖励
- 击败怪物掉落

### 3. 仙玉获取
- 升级奖励（每10级）
- 完成成就
- 参与活动
- 充值购买（未实现）

### 4. 技能搭配
**天玄宗（法术输出）**
- 雷霆一击 + 连锁闪电 + 雷暴术
- 优先学习雷电精通（被动）

**剑心派（物理输出）**
- 剑气斩 + 三连斩 + 剑气风暴
- 优先学习致命一击（被动）

**灵音阁（辅助治疗）**
- 治愈之音 + 群体治疗 + 祝福之音
- 后期学习复活术

**幽冥殿（封印控制）**
- 诅咒之力 + 封印术 + 剧毒之术
- 后期学习群体诅咒

---

## ❓ 常见问题

### Q1: 如何获取Token？
**A**: 通过登录接口获取
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"your@email.com","password":"yourpassword"}'
```

### Q2: Token过期怎么办？
**A**: Token默认15分钟过期，需要重新登录获取新Token

### Q3: 如何查看角色ID？
**A**: 登录后调用角色信息接口
```bash
curl -X GET http://localhost:3000/api/character \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Q4: 金币不足怎么办？
**A**: 
- 出售背包中的物品
- 完成任务获得奖励
- 升级获得金币奖励

### Q5: 技能点不够怎么办？
**A**: 
- 升级获得技能点（每级1点）
- 每5级额外获得1点
- 重置技能返还所有技能点（消耗100仙玉）

### Q6: 如何查看所有API？
**A**: 访问 http://localhost:3000/api/docs 查看Swagger文档

### Q7: 数据库连接失败？
**A**: 
```bash
# 检查Docker容器状态
docker-compose ps

# 重启容器
docker-compose restart

# 查看日志
docker-compose logs mongodb
```

### Q8: 前端无法连接后端？
**A**: 检查 `client/.env` 文件
```env
VITE_API_BASE_URL=http://localhost:3000/api
```

---

## 🔧 开发者工具

### 使用Postman测试

1. 导入API集合
2. 设置环境变量：
   - `baseUrl`: http://localhost:3000
   - `token`: 你的访问令牌

### 使用curl测试

```bash
# 设置Token环境变量
export TOKEN="your_access_token_here"

# 使用Token调用API
curl -X GET http://localhost:3000/api/level/{characterId} \
  -H "Authorization: Bearer $TOKEN"
```

### 查看后端日志

```bash
# 实时查看日志
cd backend
npm run start:dev

# 查看Docker日志
docker-compose logs -f
```

---

## 📚 相关文档

- [系统开发指南](./SYSTEMS_DEVELOPMENT_GUIDE.md) - 详细的系统说明
- [API测试指南](./API_TESTING_GUIDE.md) - 完整的API测试用例
- [开发总结](./DEVELOPMENT_SUMMARY.md) - 项目开发总结
- [快速启动](./QUICK_START.md) - 快速启动指南

---

## 🎉 开始游戏

现在你已经了解了如何使用仙灵纪元的所有系统！

**推荐游戏流程**：
1. 注册账号 → 创建角色
2. 购买装备 → 学习技能
3. 完成任务 → 升级角色
4. 添加好友 → 组队冒险
5. 创建公会 → 共同成长

**祝你游戏愉快！** ⚔️🎮✨
