# 🧪 API测试指南

## 📋 测试前准备

### 1. 启动服务
```bash
# 后端
cd backend
npm run start:dev

# 前端
cd client
npm run dev
```

### 2. 获取测试Token
```bash
# 注册账号
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@game.com",
    "password": "Test123456!",
    "username": "TestPlayer"
  }'

# 登录获取token
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@game.com",
    "password": "Test123456!"
  }'

# 保存返回的 accessToken 用于后续请求
export TOKEN="your_access_token_here"
```

---

## 1️⃣ 等级系统测试

### 获取角色等级信息
```bash
curl -X GET http://localhost:3000/api/level/{characterId} \
  -H "Authorization: Bearer $TOKEN"
```

### 添加经验值
```bash
# 添加1000点经验
curl -X POST http://localhost:3000/api/level/{characterId}/add-exp \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "exp": 1000,
    "reason": "完成任务"
  }'

# 添加大量经验测试升级
curl -X POST http://localhost:3000/api/level/{characterId}/add-exp \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "exp": 50000,
    "reason": "测试升级"
  }'
```

### 计算活动经验奖励
```bash
curl -X POST http://localhost:3000/api/level/calculate-exp \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "activityType": "wildBattle",
    "params": {
      "levelDiff": 5,
      "winStreak": 3,
      "firstClear": true
    }
  }'
```

### 获取等级排行榜
```bash
# 获取前100名
curl -X GET http://localhost:3000/api/level/leaderboard/100 \
  -H "Authorization: Bearer $TOKEN"
```

### 批量添加经验
```bash
curl -X POST http://localhost:3000/api/level/batch-add-exp \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "updates": [
      {
        "characterId": "char1_id",
        "exp": 1000,
        "reason": "完成日常任务"
      },
      {
        "characterId": "char2_id",
        "exp": 2000,
        "reason": "完成副本"
      }
    ]
  }'
```

---

## 2️⃣ 技能系统测试

### 获取所有门派技能
```bash
curl -X GET http://localhost:3000/api/skill/all \
  -H "Authorization: Bearer $TOKEN"
```

### 获取可学习的技能
```bash
curl -X GET http://localhost:3000/api/skill/{characterId}/available \
  -H "Authorization: Bearer $TOKEN"
```

### 获取已学习的技能
```bash
curl -X GET http://localhost:3000/api/skill/{characterId}/learned \
  -H "Authorization: Bearer $TOKEN"
```

### 学习技能
```bash
# 学习天玄宗雷霆一击
curl -X POST http://localhost:3000/api/skill/{characterId}/learn \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "skillId": "tianxuan_thunder_strike"
  }'

# 学习剑心派剑气斩
curl -X POST http://localhost:3000/api/skill/{characterId}/learn \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "skillId": "jianxin_sword_slash"
  }'
```

### 重置技能
```bash
curl -X POST http://localhost:3000/api/skill/{characterId}/reset \
  -H "Authorization: Bearer $TOKEN"
```

---

## 3️⃣ 商店系统测试

### 获取所有商店
```bash
curl -X GET http://localhost:3000/api/shop/all \
  -H "Authorization: Bearer $TOKEN"
```

### 获取可购买商品
```bash
# 普通商店
curl -X GET http://localhost:3000/api/shop/{characterId}/general \
  -H "Authorization: Bearer $TOKEN"

# 装备商店
curl -X GET http://localhost:3000/api/shop/{characterId}/equipment \
  -H "Authorization: Bearer $TOKEN"

# 宝石商店
curl -X GET http://localhost:3000/api/shop/{characterId}/gem \
  -H "Authorization: Bearer $TOKEN"

# 特殊商店
curl -X GET http://localhost:3000/api/shop/{characterId}/special \
  -H "Authorization: Bearer $TOKEN"
```

### 购买商品
```bash
# 购买5个小型生命药水
curl -X POST http://localhost:3000/api/shop/{characterId}/buy \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "shopType": "general",
    "itemId": "hp_potion_small",
    "quantity": 5
  }'

# 购买装备
curl -X POST http://localhost:3000/api/shop/{characterId}/buy \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "shopType": "equipment",
    "itemId": "iron_sword",
    "quantity": 1
  }'

# 购买特殊物品（仙玉）
curl -X POST http://localhost:3000/api/shop/{characterId}/buy \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "shopType": "special",
    "itemId": "exp_scroll",
    "quantity": 1
  }'
```

### 出售物品
```bash
# 出售2个小型生命药水
curl -X POST http://localhost:3000/api/shop/{characterId}/sell \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "itemId": "hp_potion_small",
    "quantity": 2
  }'
```

### 批量出售物品
```bash
curl -X POST http://localhost:3000/api/shop/{characterId}/sell-multiple \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "items": [
      {
        "itemId": "hp_potion_small",
        "quantity": 3
      },
      {
        "itemId": "mp_potion_small",
        "quantity": 2
      }
    ]
  }'
```

---

## 4️⃣ 社交系统测试

### 好友系统

#### 发送好友请求
```bash
curl -X POST http://localhost:3000/api/social/friend/request \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "fromId": "{your_character_id}",
    "toName": "TargetPlayerName"
  }'
```

#### 获取待处理的好友请求
```bash
curl -X GET http://localhost:3000/api/social/friend/requests/{characterId} \
  -H "Authorization: Bearer $TOKEN"
```

#### 接受好友请求
```bash
curl -X POST http://localhost:3000/api/social/friend/accept/{requestId} \
  -H "Authorization: Bearer $TOKEN"
```

#### 拒绝好友请求
```bash
curl -X POST http://localhost:3000/api/social/friend/reject/{requestId} \
  -H "Authorization: Bearer $TOKEN"
```

#### 获取好友列表
```bash
curl -X GET http://localhost:3000/api/social/friend/{characterId} \
  -H "Authorization: Bearer $TOKEN"
```

#### 删除好友
```bash
curl -X DELETE http://localhost:3000/api/social/friend/{characterId}/{friendId} \
  -H "Authorization: Bearer $TOKEN"
```

### 组队系统

#### 创建队伍
```bash
curl -X POST http://localhost:3000/api/social/team/create \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "leaderId": "{your_character_id}"
  }'
```

#### 邀请加入队伍
```bash
curl -X POST http://localhost:3000/api/social/team/{teamId}/invite \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "targetId": "{target_character_id}"
  }'
```

#### 获取队伍信息
```bash
curl -X GET http://localhost:3000/api/social/team/{teamId} \
  -H "Authorization: Bearer $TOKEN"
```

#### 离开队伍
```bash
curl -X POST http://localhost:3000/api/social/team/{teamId}/leave \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "characterId": "{your_character_id}"
  }'
```

### 公会系统

#### 创建公会
```bash
curl -X POST http://localhost:3000/api/social/guild/create \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "leaderId": "{your_character_id}",
    "guildName": "仙灵阁"
  }'
```

#### 获取公会列表
```bash
curl -X GET http://localhost:3000/api/social/guild/list/all \
  -H "Authorization: Bearer $TOKEN"
```

#### 加入公会
```bash
curl -X POST http://localhost:3000/api/social/guild/{guildId}/join \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "characterId": "{your_character_id}"
  }'
```

#### 获取公会信息
```bash
curl -X GET http://localhost:3000/api/social/guild/{guildId} \
  -H "Authorization: Bearer $TOKEN"
```

#### 离开公会
```bash
curl -X POST http://localhost:3000/api/social/guild/leave \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "characterId": "{your_character_id}"
  }'
```

---

## 5️⃣ 综合测试场景

### 场景1: 新手成长流程

```bash
# 1. 创建角色后添加初始经验
curl -X POST http://localhost:3000/api/level/{characterId}/add-exp \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"exp": 5000}'

# 2. 学习第一个技能
curl -X POST http://localhost:3000/api/skill/{characterId}/learn \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"skillId": "tianxuan_thunder_strike"}'

# 3. 购买装备
curl -X POST http://localhost:3000/api/shop/{characterId}/buy \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "shopType": "equipment",
    "itemId": "iron_sword",
    "quantity": 1
  }'

# 4. 购买药水
curl -X POST http://localhost:3000/api/shop/{characterId}/buy \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "shopType": "general",
    "itemId": "hp_potion_small",
    "quantity": 10
  }'
```

### 场景2: 组队打副本

```bash
# 1. 创建队伍
TEAM_RESPONSE=$(curl -X POST http://localhost:3000/api/social/team/create \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"leaderId": "{leader_id}"}')

TEAM_ID=$(echo $TEAM_RESPONSE | jq -r '.data.id')

# 2. 邀请队友
curl -X POST http://localhost:3000/api/social/team/$TEAM_ID/invite \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"targetId": "{friend_id}"}'

# 3. 查看队伍信息
curl -X GET http://localhost:3000/api/social/team/$TEAM_ID \
  -H "Authorization: Bearer $TOKEN"
```

### 场景3: 公会活动

```bash
# 1. 创建公会
GUILD_RESPONSE=$(curl -X POST http://localhost:3000/api/social/guild/create \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "leaderId": "{leader_id}",
    "guildName": "仙灵殿"
  }')

GUILD_ID=$(echo $GUILD_RESPONSE | jq -r '.data.id')

# 2. 其他玩家加入
curl -X POST http://localhost:3000/api/social/guild/$GUILD_ID/join \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"characterId": "{member_id}"}'

# 3. 查看公会信息
curl -X GET http://localhost:3000/api/social/guild/$GUILD_ID \
  -H "Authorization: Bearer $TOKEN"
```

---

## 📊 性能测试

### 并发测试工具

使用 Apache Bench (ab) 进行压力测试：

```bash
# 安装 ab
# Ubuntu: sudo apt-get install apache2-utils
# macOS: brew install httpd

# 测试等级查询接口 (100个并发，1000次请求)
ab -n 1000 -c 100 \
  -H "Authorization: Bearer $TOKEN" \
  http://localhost:3000/api/level/{characterId}

# 测试商店列表接口
ab -n 1000 -c 100 \
  -H "Authorization: Bearer $TOKEN" \
  http://localhost:3000/api/shop/all
```

---

## 🐛 常见错误处理

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```
**解决**: 检查Token是否正确，是否已过期

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "角色不存在"
}
```
**解决**: 检查characterId是否正确

### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "请求过于频繁"
}
```
**解决**: 等待一段时间后重试，或调整速率限制配置

---

## 📝 测试检查清单

### 等级系统 ✅
- [ ] 添加经验值
- [ ] 升级触发
- [ ] 属性成长
- [ ] 技能点奖励
- [ ] 升级奖励发放
- [ ] 等级排行榜

### 技能系统 ✅
- [ ] 获取可学习技能
- [ ] 学习技能
- [ ] 技能点消耗
- [ ] 前置技能检查
- [ ] 被动技能生效
- [ ] 技能重置

### 商店系统 ✅
- [ ] 查看商品列表
- [ ] 购买商品
- [ ] 货币扣除
- [ ] 物品添加到背包
- [ ] 出售物品
- [ ] 批量出售

### 社交系统 ✅
- [ ] 发送好友请求
- [ ] 接受/拒绝请求
- [ ] 好友列表
- [ ] 创建队伍
- [ ] 队伍邀请
- [ ] 创建公会
- [ ] 加入/离开公会

---

## 🎯 测试建议

1. **按顺序测试**: 先测试基础功能，再测试复杂场景
2. **数据准备**: 确保测试数据充足（金币、仙玉、等级等）
3. **错误处理**: 测试各种异常情况
4. **性能测试**: 在开发环境进行压力测试
5. **日志查看**: 观察后端日志输出

---

**测试愉快！** 🎮
