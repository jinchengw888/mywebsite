# 战斗模拟API示例

## POST /api/battle/simulate

### 请求示例

```json
{
  "allyTeam": [
    {
      "id": "player1",
      "name": "测试仙灵",
      "type": "player",
      "side": "ally",
      "hp": 230,
      "maxHp": 230,
      "mp": 308,
      "maxMp": 308,
      "atk": 43,
      "def": 38,
      "matk": 62,
      "mdef": 42,
      "spd": 67,
      "crit": 7,
      "skills": [
        {
          "id": "thunder_strike",
          "name": "雷霆一击",
          "mpCost": 20,
          "type": "magic_damage",
          "target": "single",
          "power": 120
        },
        {
          "id": "thunder_storm",
          "name": "雷暴术",
          "mpCost": 60,
          "type": "magic_damage",
          "target": "all",
          "power": 100
        }
      ]
    },
    {
      "id": "pet1",
      "name": "小灵狐",
      "type": "pet",
      "side": "ally",
      "hp": 130,
      "maxHp": 130,
      "mp": 0,
      "maxMp": 0,
      "atk": 35,
      "def": 27,
      "matk": 33,
      "mdef": 27,
      "spd": 90,
      "crit": 5,
      "skills": [
        {
          "id": "quick_attack",
          "name": "快速攻击",
          "mpCost": 0,
          "type": "physical_damage",
          "target": "single",
          "power": 100
        }
      ]
    }
  ],
  "enemyTeam": [
    {
      "id": "enemy1",
      "name": "史莱姆",
      "type": "enemy",
      "side": "enemy",
      "hp": 50,
      "maxHp": 50,
      "mp": 0,
      "maxMp": 0,
      "atk": 15,
      "def": 10,
      "matk": 10,
      "mdef": 8,
      "spd": 30,
      "crit": 2,
      "skills": []
    },
    {
      "id": "enemy2",
      "name": "野狼",
      "type": "enemy",
      "side": "enemy",
      "hp": 60,
      "maxHp": 60,
      "mp": 0,
      "maxMp": 0,
      "atk": 20,
      "def": 12,
      "matk": 8,
      "mdef": 10,
      "spd": 35,
      "crit": 5,
      "skills": []
    }
  ],
  "actions": [
    {
      "actorId": "player1",
      "type": "skill",
      "skillId": "thunder_strike",
      "targetId": "enemy1"
    },
    {
      "actorId": "pet1",
      "type": "attack",
      "targetId": "enemy2"
    }
  ]
}
```

### 响应示例（5回合战斗）

```json
{
  "success": true,
  "battleId": "battle_20251012_001",
  "result": {
    "winner": "ally",
    "isFinished": true,
    "totalRounds": 5,
    "duration": 12.5
  },
  "finalState": {
    "allyTeam": [
      {
        "id": "player1",
        "name": "测试仙灵",
        "hp": 185,
        "maxHp": 230,
        "mp": 228,
        "maxMp": 308,
        "isDead": false,
        "buffs": [],
        "debuffs": []
      },
      {
        "id": "pet1",
        "name": "小灵狐",
        "hp": 98,
        "maxHp": 130,
        "isDead": false,
        "buffs": [],
        "debuffs": []
      }
    ],
    "enemyTeam": [
      {
        "id": "enemy1",
        "name": "史莱姆",
        "hp": 0,
        "maxHp": 50,
        "isDead": true
      },
      {
        "id": "enemy2",
        "name": "野狼",
        "hp": 0,
        "maxHp": 60,
        "isDead": true
      }
    ]
  },
  "battleLog": [
    {
      "round": 1,
      "message": "战斗开始！",
      "type": "system"
    },
    {
      "round": 1,
      "message": "第 1 回合开始",
      "type": "system"
    },
    {
      "round": 1,
      "message": "小灵狐 使用 快速攻击",
      "type": "action"
    },
    {
      "round": 1,
      "message": "对 野狼 造成 28 点物理伤害",
      "type": "damage",
      "data": {
        "damage": 28,
        "targetId": "enemy2"
      }
    },
    {
      "round": 1,
      "message": "测试仙灵 使用 雷霆一击",
      "type": "action"
    },
    {
      "round": 1,
      "message": "对 史莱姆 造成 68 点法术伤害",
      "type": "damage",
      "data": {
        "damage": 68,
        "targetId": "enemy1"
      }
    },
    {
      "round": 1,
      "message": "野狼 攻击 小灵狐，造成 8 点伤害",
      "type": "damage",
      "data": {
        "damage": 8,
        "targetId": "pet1"
      }
    },
    {
      "round": 2,
      "message": "第 2 回合开始",
      "type": "system"
    },
    {
      "round": 2,
      "message": "小灵狐 使用 快速攻击",
      "type": "action"
    },
    {
      "round": 2,
      "message": "对 野狼 造成 32 点物理伤害",
      "type": "damage",
      "data": {
        "damage": 32,
        "targetId": "enemy2"
      }
    },
    {
      "round": 2,
      "message": "野狼 倒下了",
      "type": "death",
      "data": {
        "targetId": "enemy2"
      }
    },
    {
      "round": 2,
      "message": "测试仙灵 使用 雷霆一击",
      "type": "action"
    },
    {
      "round": 2,
      "message": "暴击！",
      "type": "system"
    },
    {
      "round": 2,
      "message": "对 史莱姆 造成 102 点法术伤害",
      "type": "damage",
      "data": {
        "damage": 102,
        "targetId": "enemy1"
      }
    },
    {
      "round": 2,
      "message": "史莱姆 倒下了",
      "type": "death",
      "data": {
        "targetId": "enemy1"
      }
    },
    {
      "round": 2,
      "message": "战斗胜利！",
      "type": "system"
    }
  ],
  "rewards": {
    "exp": 500,
    "coins": 200,
    "items": [
      {
        "itemId": "hp_potion_small",
        "quantity": 2
      },
      {
        "itemId": "enhance_stone",
        "quantity": 1
      }
    ]
  },
  "statistics": {
    "totalDamageDealt": 230,
    "totalDamageTaken": 45,
    "skillsUsed": 4,
    "criticalHits": 1,
    "roundsCompleted": 2
  }
}
```

### 响应字段说明

| 字段 | 类型 | 说明 |
|------|------|------|
| success | boolean | 是否成功 |
| battleId | string | 战斗ID |
| result.winner | string | 胜利方 ('ally' / 'enemy') |
| result.isFinished | boolean | 战斗是否结束 |
| result.totalRounds | number | 总回合数 |
| result.duration | number | 战斗时长（秒） |
| finalState | object | 最终战斗状态 |
| battleLog | array | 战斗日志 |
| rewards | object | 奖励 |
| statistics | object | 战斗统计 |

### 战斗日志类型

| type | 说明 |
|------|------|
| system | 系统消息 |
| action | 行动消息 |
| damage | 伤害消息 |
| heal | 治疗消息 |
| buff | 增益消息 |
| debuff | 减益消息 |
| death | 死亡消息 |

### 错误响应

```json
{
  "success": false,
  "error": {
    "code": "INVALID_TEAM",
    "message": "队伍配置无效"
  }
}
```

### 使用Postman测试

1. 导入 `postman_collection.json`
2. 设置环境变量 `{{baseUrl}}` = `http://localhost:3000`
3. 先调用 `/auth/login` 获取 token
4. 在 Authorization 中设置 Bearer Token
5. 发送 POST 请求到 `/api/battle/simulate`

### curl示例

```bash
curl -X POST http://localhost:3000/api/battle/simulate \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d @battle_request.json
```
