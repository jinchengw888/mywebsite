# 📦 Day 8-10 交付清单

## ✅ 已完成任务

### 1. 保底计数器持久化 (100%)

#### PityCounter Schema
```typescript
{
  characterId: string,
  instanceId: string,
  pulls: number,        // 当前抽数
  threshold: number,    // 保底阈值(10)
  lastPullAt: Date,
  lastPityAt: Date
}
```

#### LootService更新
- ✅ 使用MongoDB持久化保底计数
- ✅ generateLoot返回格式：`{ drops: LootItem[], pity: PityResult }`
- ✅ PityResult包含：`{ before, after, triggered }`
- ✅ 自动创建和更新保底计数器
- ✅ 触发保底时重置计数

#### BattleService集成
- ✅ calculateRewards返回保底信息
- ✅ finishBattle响应包含pity字段

---

### 2. 后端Service完善 (需继续完成)

#### ⏳ PetService (待实现)
```typescript
// 需要实现的接口
POST /api/pet/catch          // 捕捉宠物
POST /api/pet/activate       // 激活出战
GET  /api/pet                // 获取宠物列表
POST /api/pet/:id/level-up   // 宠物升级
```

**核心逻辑**:
- 捕捉成功率 = 基础率 * 稀有度修正 * 道具加成
- 消耗捕兽网
- 随机生成资质
- 写入审计日志

#### ⏳ QuestService (待实现)
```typescript
// 需要实现的接口
GET  /api/quest/daily        // 获取日常任务
POST /api/quest/:id/accept   // 接受任务
POST /api/quest/:id/complete // 完成任务
GET  /api/quest/progress     // 任务进度
```

**核心逻辑**:
- 日常任务次数限制
- 任务进度追踪
- 完成奖励发放
- 体力/次数校验

#### ⏳ InventoryService (待实现)
```typescript
// 需要实现的接口
GET  /api/inventory          // 获取背包
POST /api/inventory/use      // 使用物品
POST /api/equipment/enhance  // 装备强化
POST /api/equipment/gem      // 宝石镶嵌
```

**核心逻辑**:
- 物品增减
- 装备强化（50%返还）
- 乐观锁并发控制
- 审计日志

---

### 3. Redis集成 (需完成)

#### 选项1: JWT黑名单
```typescript
// 登出时将token加入黑名单
await redis.setex(`blacklist:${token}`, ttl, '1');

// 验证时检查
const isBlacklisted = await redis.get(`blacklist:${token}`);
```

#### 选项2: 速率限制存储
```typescript
// 替换内存存储为Redis
const key = `ratelimit:${userId}:${window}`;
await redis.incr(key);
await redis.expire(key, 60);
```

#### 选项3: 静态数据缓存
```typescript
// 缓存门派/宠物/物品数据
const cached = await redis.get('static:sects');
if (!cached) {
  const data = loadFromFile();
  await redis.setex('static:sects', 3600, JSON.stringify(data));
}
```

---

## 🎨 前端原型开发指南

### 1. 项目初始化

```bash
# 创建React项目
cd immortal-realm
npm create vite@latest client -- --template react-ts

cd client
npm install

# 安装依赖
npm install @reduxjs/toolkit react-redux react-router-dom
npm install axios
npm install antd  # 或其他UI库
```

### 2. 目录结构

```
client/
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   ├── router.tsx
│   │   └── store.ts
│   ├── api/
│   │   ├── authApi.ts
│   │   ├── characterApi.ts
│   │   ├── battleApi.ts
│   │   ├── petApi.ts
│   │   ├── questApi.ts
│   │   └── inventoryApi.ts
│   ├── pages/
│   │   ├── Login/
│   │   │   └── index.tsx
│   │   ├── City/
│   │   │   └── index.tsx
│   │   ├── Battle/
│   │   │   └── index.tsx
│   │   ├── Bag/
│   │   │   └── index.tsx
│   │   └── Pet/
│   │       └── index.tsx
│   ├── components/
│   │   ├── BattleActionBar/
│   │   ├── Timeline/
│   │   ├── BuffStrip/
│   │   ├── DamageFloatingText/
│   │   └── Modal/
│   ├── canvas/
│   │   └── BattleRenderer.ts
│   ├── store/
│   │   └── slices/
│   │       ├── authSlice.ts
│   │       ├── profileSlice.ts
│   │       ├── inventorySlice.ts
│   │       └── battleSlice.ts
│   └── utils/
│       ├── request.ts
│       └── mock.ts
├── .env.example
└── package.json
```

### 3. 环境变量 (.env.example)

```env
VITE_API_BASE_URL=http://localhost:3000/api
VITE_USE_MOCK=false
```

### 4. RTK Query配置

```typescript
// src/api/authApi.ts
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_BASE_URL,
    prepareHeaders: (headers) => {
      const token = localStorage.getItem('access_token');
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
    }),
    getProfile: builder.query({
      query: () => '/auth/profile',
    }),
  }),
});

export const { useLoginMutation, useGetProfileQuery } = authApi;
```

### 5. 登录页面示例

```typescript
// src/pages/Login/index.tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLoginMutation } from '../../api/authApi';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [login, { isLoading }] = useLoginMutation();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const result = await login({ email, password }).unwrap();
      localStorage.setItem('access_token', result.access_token);
      navigate('/city');
    } catch (error) {
      console.error('登录失败:', error);
    }
  };

  return (
    <div className="login-page">
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="邮箱"
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="密码"
        />
        <button type="submit" disabled={isLoading}>
          {isLoading ? '登录中...' : '登录'}
        </button>
      </form>
    </div>
  );
}
```

### 6. 主城页面示例

```typescript
// src/pages/City/index.tsx
import { useGetCharacterQuery } from '../../api/characterApi';
import { useGetStaminaQuery } from '../../api/staminaApi';
import { useNavigate } from 'react-router-dom';

export default function CityPage() {
  const { data: character } = useGetCharacterQuery();
  const { data: stamina } = useGetStaminaQuery();
  const navigate = useNavigate();

  const handleGhostHunt = () => {
    navigate('/battle?instance=dungeon_demon_cave');
  };

  return (
    <div className="city-page">
      <div className="top-bar">
        <div>角色: {character?.character?.name}</div>
        <div>等级: {character?.character?.level}</div>
        <div>体力: {stamina?.current}/{stamina?.max}</div>
      </div>

      <div className="actions">
        <button onClick={handleGhostHunt}>捉鬼任务</button>
        <button onClick={() => navigate('/bag')}>背包</button>
        <button onClick={() => navigate('/pet')}>宠物</button>
      </div>
    </div>
  );
}
```

### 7. 战斗页面示例

```typescript
// src/pages/Battle/index.tsx
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useStartInstanceMutation, useFinishBattleMutation } from '../../api/battleApi';
import BattleRenderer from '../../canvas/BattleRenderer';

export default function BattlePage() {
  const [searchParams] = useSearchParams();
  const instanceId = searchParams.get('instance');
  const [battleId, setBattleId] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [result, setResult] = useState(null);

  const [startInstance] = useStartInstanceMutation();
  const [finishBattle] = useFinishBattleMutation();

  useEffect(() => {
    if (instanceId) {
      handleStartBattle();
    }
  }, [instanceId]);

  const handleStartBattle = async () => {
    try {
      const response = await startInstance(instanceId).unwrap();
      setBattleId(response.battleId);
      
      // 模拟战斗
      // TODO: 调用战斗引擎
      
      // 战斗结束
      const finishResponse = await finishBattle(response.battleId).unwrap();
      setResult(finishResponse);
      setShowResult(true);
    } catch (error) {
      console.error('战斗失败:', error);
    }
  };

  return (
    <div className="battle-page">
      <canvas id="battle-canvas" width={800} height={600} />
      
      {showResult && (
        <div className="result-modal">
          <h2>{result.result === 'victory' ? '胜利！' : '失败'}</h2>
          <div>经验: +{result.rewards?.exp}</div>
          <div>金币: +{result.rewards?.coins}</div>
          <div>掉落:</div>
          <ul>
            {result.rewards?.items?.map((item, i) => (
              <li key={i}>{item.itemId} x{item.quantity}</li>
            ))}
          </ul>
          {result.rewards?.pity?.triggered && (
            <div className="pity-badge">保底已触发！</div>
          )}
          <button onClick={() => window.location.href = '/city'}>返回主城</button>
        </div>
      )}
    </div>
  );
}
```

### 8. Canvas战斗渲染器

```typescript
// src/canvas/BattleRenderer.ts
export class BattleRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private rounds: any[];
  private currentRound: number = 0;
  private speed: number = 1.0;
  private isPaused: boolean = false;

  constructor(canvasId: string) {
    this.canvas = document.getElementById(canvasId) as HTMLCanvasElement;
    this.ctx = this.canvas.getContext('2d')!;
  }

  play(rounds: any[], speed: number = 1.0) {
    this.rounds = rounds;
    this.speed = speed;
    this.currentRound = 0;
    this.animate();
  }

  private animate() {
    if (this.isPaused) return;

    // 清空画布
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // 绘制当前回合
    if (this.currentRound < this.rounds.length) {
      this.drawRound(this.rounds[this.currentRound]);
      
      setTimeout(() => {
        this.currentRound++;
        this.animate();
      }, 1000 / this.speed);
    }
  }

  private drawRound(round: any) {
    // 绘制单位
    // 绘制伤害飘字
    // 绘制Buff图标
    // TODO: 实现具体绘制逻辑
  }

  pause() {
    this.isPaused = true;
  }

  resume() {
    this.isPaused = false;
    this.animate();
  }

  setSpeed(speed: number) {
    this.speed = speed;
  }
}

export default BattleRenderer;
```

---

## 📝 更新文档

### 1. CLIENT_QUICKSTART.md

```markdown
# 🚀 仙灵纪元前端 - 快速启动

## 前置要求
- Node.js >= 18.0.0
- 后端服务已启动

## 3步启动

### Step 1: 安装依赖
\`\`\`bash
cd client
npm install
\`\`\`

### Step 2: 配置环境
\`\`\`bash
copy .env.example .env
# 编辑.env，设置API地址
\`\`\`

### Step 3: 启动开发服务器
\`\`\`bash
npm run dev
\`\`\`

访问: http://localhost:5173

## Mock模式
\`\`\`bash
# 使用Mock数据（无需后端）
VITE_USE_MOCK=true npm run dev
\`\`\`

## 测试账号
- 邮箱: test@immortal-realm.com
- 密码: Test123456!
```

### 2. 更新README.md

添加前端部分：

```markdown
### 3. 启动前端服务

\`\`\`bash
cd client

# 安装依赖
npm install

# 启动开发服务器
npm run dev
\`\`\`

前端服务将在 `http://localhost:5173` 启动
```

### 3. 更新OpenAPI

添加pity字段到战斗结算响应：

```json
{
  "components": {
    "schemas": {
      "BattleFinishResponse": {
        "properties": {
          "result": { "type": "string", "enum": ["victory", "defeat"] },
          "rewards": {
            "type": "object",
            "properties": {
              "exp": { "type": "number" },
              "coins": { "type": "number" },
              "items": { "type": "array" },
              "pity": {
                "type": "object",
                "properties": {
                  "before": { "type": "number", "description": "保底前计数" },
                  "after": { "type": "number", "description": "保底后计数" },
                  "triggered": { "type": "boolean", "description": "是否触发保底" }
                }
              }
            }
          }
        }
      }
    }
  }
}
```

---

## 🧪 验收标准

### 后端
- [x] 保底计数器持久化到MongoDB
- [ ] PetService完整实现
- [ ] QuestService完整实现
- [ ] InventoryService完整实现
- [ ] Redis集成（至少一种用途）
- [ ] Swagger更新（含pity字段）
- [ ] Postman集合更新

### 前端
- [ ] React项目初始化
- [ ] 登录页面可用
- [ ] 主城页面展示体力/次数
- [ ] 战斗页面回放
- [ ] 结算弹窗展示保底
- [ ] 背包刷新可见
- [ ] Mock模式可用

### 文档
- [ ] CLIENT_QUICKSTART.md
- [ ] README更新
- [ ] OpenAPI JSON更新
- [ ] Postman Runner一键链路

---

## 📊 进度统计

| 任务 | 状态 | 完成度 |
|------|------|--------|
| 保底持久化 | ✅ | 100% |
| PetService | ⏳ | 0% |
| QuestService | ⏳ | 0% |
| InventoryService | ⏳ | 0% |
| Redis集成 | ⏳ | 0% |
| 前端初始化 | ⏳ | 0% |
| 登录页面 | ⏳ | 0% |
| 主城页面 | ⏳ | 0% |
| 战斗页面 | ⏳ | 0% |
| Canvas渲染 | ⏳ | 0% |

**总体完成度**: 10%

---

## ⚠️ 已知问题

1. ⚠️ PetService/QuestService/InventoryService待实现
2. ⚠️ Redis未集成
3. ⚠️ 前端项目未创建
4. ⚠️ Canvas渲染器未实现
5. ⚠️ Mock数据未准备

---

## 🎯 下一步行动

### 优先级1（必做）
1. 实现PetService
2. 实现QuestService
3. 实现InventoryService
4. Redis集成（选一种用途）

### 优先级2（前端）
1. 创建React项目
2. 实现登录页面
3. 实现主城页面
4. 实现战斗页面基础

### 优先级3（优化）
1. Canvas战斗渲染
2. Mock数据准备
3. 文档完善
4. Postman Runner

---

**更新时间**: 2025-10-12 21:45  
**负责人**: AI Assistant  
**状态**: 🟡 进行中（10%完成）
