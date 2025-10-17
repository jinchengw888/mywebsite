# 🚀 快速启动指南

## 当前状态

✅ **已完成**:
- 后端基础架构
- 9个门派系统
- 怪物系统（10种）
- 阵型系统（9种）
- 武器系统（4类）
- 等级经验系统
- 降魔任务系统
- 野外遭遇系统

⏳ **进行中**:
- 前端界面开发
- 战斗系统集成
- 地图系统

## 立即可用的功能

### 1. 测试现有后端 API

后端已经在运行，您可以立即测试以下API：

#### 获取门派数据
```bash
curl http://localhost:3000/api/data/sects
```

#### 获取怪物数据
```bash
# 需要先创建 monsters controller
```

#### 获取阵型数据
```bash
# 需要先创建 formations controller
```

### 2. 当前可以做的事情

1. **登录/注册** ✅
   - 访问 http://localhost:5173
   - 使用测试账号: test@immortal.com / Test123456

2. **查看门派信息** ✅
   - 9个门派已配置完成
   - 每个门派有独立必杀技

3. **查看游戏数据** ✅
   - 怪物池
   - 武器配置
   - 阵型系统

## 下一步：快速集成核心功能

### 步骤 1: 添加降魔任务 API

创建文件: `backend/src/modules/exorcism/exorcism.module.ts`

```typescript
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ExorcismController } from './exorcism.controller';
import { ExorcismService } from '../../services/exorcism.service';
import { EncounterService } from '../../services/encounter.service';
import { Exorcism, ExorcismSchema } from '../../schemas/exorcism.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Exorcism.name, schema: ExorcismSchema },
    ]),
  ],
  controllers: [ExorcismController],
  providers: [ExorcismService, EncounterService],
  exports: [ExorcismService],
})
export class ExorcismModule {}
```

创建文件: `backend/src/modules/exorcism/exorcism.controller.ts`

```typescript
import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { ExorcismService } from '../../services/exorcism.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('exorcism')
@UseGuards(JwtAuthGuard)
export class ExorcismController {
  constructor(private exorcismService: ExorcismService) {}

  @Get('progress')
  async getProgress(@Request() req) {
    const characterId = req.user.characterId; // 需要从用户获取角色ID
    return this.exorcismService.getTodayProgress(characterId);
  }

  @Post('start')
  async startBattle(@Request() req, @Body() body: { characterLevel: number }) {
    const characterId = req.user.characterId;
    return this.exorcismService.startExorcismBattle(characterId, body.characterLevel);
  }

  @Post('complete')
  async completeBattle(@Request() req, @Body() body: { victory: boolean }) {
    const characterId = req.user.characterId;
    return this.exorcismService.completeBattle(characterId, body.victory);
  }

  @Post('claim-reward')
  async claimReward(@Request() req, @Body() body: { round: number }) {
    const characterId = req.user.characterId;
    return this.exorcismService.claimRoundReward(characterId, body.round);
  }
}
```

然后在 `app.module.ts` 中导入:

```typescript
import { ExorcismModule } from './modules/exorcism/exorcism.module';

@Module({
  imports: [
    // ... 其他模块
    ExorcismModule,
  ],
})
export class AppModule {}
```

### 步骤 2: 更新角色创建

修改 `backend/src/modules/character/character.service.ts`:

```typescript
async createCharacter(
  userId: string,
  data: {
    name: string;
    race: 'mortal' | 'celestial' | 'demon';
    gender: 'male' | 'female';
    sect: string;
    appearance: {
      hairStyle: number;
      hairColor: string;
      faceStyle: number;
    };
  },
) {
  // 检查角色名是否已存在
  const existingCharacter = await this.characterModel.findOne({ name: data.name });
  if (existingCharacter) {
    throw new BadRequestException('角色名已被使用');
  }

  // 检查用户是否已有角色
  const user = await this.userModel.findById(userId);
  if (!user) {
    throw new NotFoundException('用户不存在');
  }

  if (user.characters && user.characters.length > 0) {
    throw new BadRequestException('每个账号只能创建一个角色');
  }

  // 获取门派数据
  const sectDataPath = path.join(__dirname, '../../../data/sects_complete.json');
  const sectData = JSON.parse(fs.readFileSync(sectDataPath, 'utf-8'));
  const sect = sectData.sects.find((s: any) => s.id === data.sect);

  if (!sect) {
    throw new BadRequestException('门派不存在');
  }

  // 创建角色
  const character = await this.characterModel.create({
    name: data.name,
    userId,
    race: data.race,
    gender: data.gender,
    sect: data.sect,
    appearance: {
      bodyType: `${data.race}_${data.gender}`,
      ...data.appearance,
    },
    level: 1,
    exp: 0,
    ...sect.baseStats,
    rage: 0,
    maxRage: 100,
    coins: 1000,
    gems: 100,
    stamina: 120,
    maxStamina: 120,
    learnedSkills: sect.startingSkills,
    equipment: {},
    inventory: sect.startingItems,
    pets: [],
    mounts: [],
    position: {
      mapId: sect.mapId,
      x: 400,
      y: 300,
    },
    formation: 'sky',
    dailyProgress: {},
  });

  // 更新用户的角色列表
  user.characters = user.characters || [];
  user.characters.push(character._id.toString());
  await user.save();

  return character;
}
```

### 步骤 3: 前端添加降魔页面

创建 `client/src/pages/ExorcismPage.tsx` (已在指南中提供)

然后在路由中添加:

```typescript
// client/src/App.tsx
import ExorcismPage from './pages/ExorcismPage';

<Route
  path="/exorcism"
  element={isAuthenticated ? <ExorcismPage /> : <Navigate to="/login" />}
/>
```

### 步骤 4: 添加怒气条组件

创建 `client/src/components/RageBar.tsx`:

```tsx
interface RageBarProps {
  current: number;
  max: number;
}

export function RageBar({ current, max }: RageBarProps) {
  const percentage = (current / max) * 100;

  return (
    <div className="rage-bar">
      <div className="rage-bar-bg">
        <div
          className="rage-bar-fill"
          style={{
            width: `${percentage}%`,
            background: percentage >= 100
              ? 'linear-gradient(90deg, #ff0000, #ff6600)'
              : 'linear-gradient(90deg, #ffaa00, #ff6600)',
          }}
        />
      </div>
      <span className="rage-text">{current} / {max}</span>
    </div>
  );
}
```

CSS:
```css
.rage-bar {
  position: relative;
  width: 200px;
  height: 24px;
}

.rage-bar-bg {
  width: 100%;
  height: 100%;
  background: #333;
  border: 2px solid #666;
  border-radius: 12px;
  overflow: hidden;
}

.rage-bar-fill {
  height: 100%;
  transition: width 0.3s ease;
  box-shadow: 0 0 10px rgba(255, 100, 0, 0.8);
}

.rage-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: white;
  font-weight: bold;
  text-shadow: 1px 1px 2px black;
}
```

## 测试流程

### 1. 启动服务

```bash
# 终端 1: 后端
cd backend
npm run start:dev

# 终端 2: 前端
cd client
npm run dev
```

### 2. 测试降魔任务

1. 登录游戏
2. 访问 `/exorcism`
3. 查看今日进度
4. 点击"开始战斗"
5. 完成10场战斗
6. 领取第1轮奖励
7. 继续第2、3轮

### 3. 测试怒气系统

1. 进入战斗
2. 观察怒气条增长
3. 怒气满100时，必杀技按钮高亮
4. 点击释放必杀技
5. 观察特效和伤害

## 常见问题

### Q: 后端启动失败？
A: 检查 MongoDB 和 Redis 是否运行
```bash
# 检查 MongoDB
netstat -ano | findstr :27017

# 检查 Redis
netstat -ano | findstr :6379
```

### Q: 前端无法连接后端？
A: 检查 `.env` 文件中的 API 地址
```
VITE_API_BASE_URL=http://localhost:3000/api
```

### Q: 角色创建失败？
A: 确保门派数据文件存在
```bash
# 检查文件
ls backend/data/sects_complete.json
```

## 性能优化建议

1. **Redis 缓存**
   - 缓存门派数据
   - 缓存怪物数据
   - 缓存阵型配置

2. **数据库索引**
   - 已添加必要索引
   - 定期检查慢查询

3. **前端优化**
   - 使用 React.memo 避免重渲染
   - 懒加载大型资源
   - 使用 Web Workers 处理复杂计算

## 下一步开发

1. ✅ 完成降魔任务系统
2. ⏳ 实现地图移动
3. ⏳ 添加武器挂点显示
4. ⏳ 集成必杀技动画
5. ⏳ 开发宠物系统
6. ⏳ 开发坐骑系统

## 获取帮助

如果遇到问题，请检查：
1. `MMORPG_IMPLEMENTATION_GUIDE.md` - 完整实现指南
2. 后端日志 - 查看错误信息
3. 浏览器控制台 - 查看前端错误
