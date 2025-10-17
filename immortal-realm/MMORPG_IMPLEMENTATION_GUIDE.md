# 梦幻西游风格 MMORPG 完整实现指南

## 📁 项目结构

```
immortal-realm/
├── backend/
│   ├── src/
│   │   ├── schemas/
│   │   │   ├── character.schema.ts ✅ (已更新)
│   │   │   ├── monster.schema.ts ✅ (已创建)
│   │   │   ├── mount.schema.ts ✅ (已创建)
│   │   │   ├── exorcism.schema.ts ✅ (已创建)
│   │   │   ├── pet.schema.ts (需要更新)
│   │   │   └── item.schema.ts (需要更新)
│   │   │
│   │   ├── services/
│   │   │   ├── level.service.ts ✅ (已创建)
│   │   │   ├── encounter.service.ts ✅ (已创建)
│   │   │   ├── exorcism.service.ts ✅ (已创建)
│   │   │   ├── appearance.service.ts (待创建)
│   │   │   ├── formation.service.ts (待创建)
│   │   │   └── rage.service.ts (待创建)
│   │   │
│   │   ├── modules/
│   │   │   ├── character/ (需要更新)
│   │   │   ├── battle/ (需要更新 - 添加怒气系统)
│   │   │   ├── exorcism/ (待创建)
│   │   │   ├── appearance/ (待创建)
│   │   │   └── map/ (待创建)
│   │   │
│   │   └── data/
│   │       ├── sects_complete.json ✅ (9个门派)
│   │       ├── monsters.json ✅ (10种怪物)
│   │       ├── formations.json ✅ (9种阵型)
│   │       ├── weapons.json ✅ (武器系统)
│   │       ├── maps.json (待创建)
│   │       └── skills.json (待创建)
│   │
├── client/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── LoginPage.tsx ✅
│   │   │   ├── CharacterCreatePage.tsx (待创建)
│   │   │   ├── MapView.tsx (待创建)
│   │   │   ├── BattlePage.tsx (需要更新)
│   │   │   ├── ExorcismPage.tsx (待创建)
│   │   │   ├── AppearancePage.tsx (待创建)
│   │   │   ├── EquipmentPage.tsx (待创建)
│   │   │   └── MountsPage.tsx (待创建)
│   │   │
│   │   ├── components/
│   │   │   ├── CharacterSprite.tsx (待创建)
│   │   │   ├── WeaponAttachment.tsx (待创建)
│   │   │   ├── RageBar.tsx (待创建)
│   │   │   ├── FormationSelector.tsx (待创建)
│   │   │   └── BattleEffects.tsx (待创建)
│   │   │
│   │   └── assets/
│   │       ├── characters/ (18个角色贴图)
│   │       ├── weapons/ (4种武器贴图)
│   │       ├── maps/ (9个门派地图)
│   │       ├── monsters/ (怪物贴图)
│   │       └── effects/ (战斗特效)
│   │
└── docs/
    ├── API.md
    ├── GAME_MECHANICS.md
    └── ASSETS_GUIDE.md
```

## 🎯 已完成的功能

### 后端 (Backend)

1. **数据模型 (Schemas)**
   - ✅ Character Schema - 扩展支持种族、性别、外观、怒气、阵型
   - ✅ Monster Schema - 怪物系统
   - ✅ Mount Schema - 坐骑系统
   - ✅ Exorcism Schema - 降魔任务

2. **核心服务 (Services)**
   - ✅ LevelService - 等级与经验系统
   - ✅ EncounterService - 野外遭遇生成
   - ✅ ExorcismService - 降魔任务管理

3. **游戏数据 (Data)**
   - ✅ 9个门派（天玄宗、剑心派、灵音阁、幽冥殿、武当、少林、峨眉、唐门、丐帮）
   - ✅ 每个门派独立必杀技
   - ✅ 10种怪物（3个种族，5个等级档次）
   - ✅ 9种阵型系统
   - ✅ 武器系统（剑、枪、法杖、刀）
   - ✅ 武器挂点配置

## 🔧 待实现的核心功能

### 1. 角色创建系统

**文件**: `backend/src/modules/character/character.service.ts`

需要添加的方法：
```typescript
async createCharacterWithAppearance(
  userId: string,
  name: string,
  race: 'mortal' | 'celestial' | 'demon',
  gender: 'male' | 'female',
  sect: string,
  appearance: {
    hairStyle: number;
    hairColor: string;
    faceStyle: number;
  }
): Promise<Character>
```

### 2. 外观系统

**文件**: `backend/src/services/appearance.service.ts`

```typescript
@Injectable()
export class AppearanceService {
  // 获取角色贴图路径
  getCharacterSprite(race: string, gender: string): string {
    return `/assets/characters/${race}_${gender}.png`;
  }

  // 获取武器挂点位置
  getWeaponSocket(weaponType: string, frame: number): {
    x: number;
    y: number;
    rotation: number;
  } {
    // 根据武器类型和动画帧返回挂点位置
  }

  // 更新角色外观
  async updateAppearance(characterId: string, appearance: any): Promise<void>
}
```

### 3. 怒气系统

**文件**: `backend/src/services/rage.service.ts`

```typescript
@Injectable()
export class RageService {
  // 计算怒气增加（受到伤害或造成伤害时）
  calculateRageGain(damage: number, isDealing: boolean): number {
    return isDealing ? damage * 0.1 : damage * 0.08;
  }

  // 检查是否可以释放必杀技
  canUseUltimate(rage: number): boolean {
    return rage >= 100;
  }

  // 执行必杀技
  async executeUltimate(character: Character, skill: any, targets: any[]): Promise<any>
}
```

### 4. 地图系统

**文件**: `backend/src/modules/map/map.controller.ts`

```typescript
@Controller('map')
export class MapController {
  @Post('move')
  async moveCharacter(
    @Body() body: { characterId: string; x: number; y: number; mapId: string }
  ): Promise<{ success: boolean; position: any }>

  @Post('teleport')
  async teleport(
    @Body() body: { characterId: string; targetMapId: string }
  ): Promise<{ success: boolean }>

  @Get(':mapId/npcs')
  async getMapNPCs(@Param('mapId') mapId: string): Promise<any[]>
}
```

### 5. 战斗系统更新

需要在现有的 `BattleService` 中添加：

```typescript
// 怒气系统
private updateRage(unit: any, damage: number, isDealing: boolean): void {
  const rageGain = isDealing ? damage * 0.1 : damage * 0.08;
  unit.rage = Math.min(100, unit.rage + rageGain);
}

// 必杀技执行
private async executeUltimate(attacker: any, skill: any, targets: any[]): Promise<any> {
  if (attacker.rage < 100) {
    throw new Error('怒气不足');
  }

  attacker.rage = 0; // 消耗怒气

  // 根据技能类型执行不同效果
  switch (skill.type) {
    case 'damage':
      return this.dealUltimateDamage(attacker, skill, targets);
    case 'heal':
      return this.healAllies(attacker, skill, targets);
    case 'buff':
      return this.applyBuffs(skill, targets);
    case 'debuff':
      return this.applyDebuffs(skill, targets);
  }
}

// 阵型加成
private applyFormationBonus(unit: any, formation: string, position: string): void {
  const formationData = this.getFormationData(formation);
  const bonus = formationData.bonuses[position]; // 'front' or 'back'

  if (bonus) {
    Object.keys(bonus).forEach(stat => {
      unit[stat] = Math.floor(unit[stat] * (1 + bonus[stat] / 100));
    });
  }
}
```

## 🎨 前端实现指南

### 1. 角色创建页面

**文件**: `client/src/pages/CharacterCreatePage.tsx`

```tsx
import { useState } from 'react';
import { useCreateCharacterMutation, useGetSectsQuery } from '../store/api';

export default function CharacterCreatePage() {
  const [step, setStep] = useState(1); // 1: 种族, 2: 性别, 3: 门派, 4: 外观
  const [race, setRace] = useState<'mortal' | 'celestial' | 'demon'>('mortal');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [sect, setSect] = useState('');
  const [name, setName] = useState('');
  const [appearance, setAppearance] = useState({
    hairStyle: 1,
    hairColor: '#000000',
    faceStyle: 1,
  });

  const { data: sects } = useGetSectsQuery();
  const [createCharacter] = useCreateCharacterMutation();

  const handleCreate = async () => {
    await createCharacter({
      name,
      race,
      gender,
      sect,
      appearance,
    });
  };

  return (
    <div className="character-create">
      {step === 1 && <RaceSelector value={race} onChange={setRace} />}
      {step === 2 && <GenderSelector value={gender} onChange={setGender} />}
      {step === 3 && <SectSelector race={race} value={sect} onChange={setSect} sects={sects} />}
      {step === 4 && <AppearanceCustomizer value={appearance} onChange={setAppearance} />}
    </div>
  );
}
```

### 2. 地图视图

**文件**: `client/src/pages/MapView.tsx`

```tsx
import { useEffect, useRef, useState } from 'react';
import * as PIXI from 'pixi.js';

export default function MapView() {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [app, setApp] = useState<PIXI.Application | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    const pixiApp = new PIXI.Application({
      width: 800,
      height: 600,
      backgroundColor: 0x1099bb,
    });

    canvasRef.current.appendChild(pixiApp.view as any);
    setApp(pixiApp);

    // 加载地图
    loadMap(pixiApp);

    return () => {
      pixiApp.destroy(true);
    };
  }, []);

  const loadMap = async (app: PIXI.Application) => {
    // 加载地图背景
    const mapTexture = await PIXI.Assets.load('/assets/maps/main_city.png');
    const mapSprite = new PIXI.Sprite(mapTexture);
    app.stage.addChild(mapSprite);

    // 加载角色
    const characterSprite = await createCharacterSprite();
    app.stage.addChild(characterSprite);

    // 添加点击移动
    app.stage.interactive = true;
    app.stage.on('pointerdown', (event) => {
      moveCharacterTo(characterSprite, event.global.x, event.global.y);
    });
  };

  const createCharacterSprite = async () => {
    const texture = await PIXI.Assets.load('/assets/characters/mortal_male.png');
    const sprite = new PIXI.Sprite(texture);
    sprite.anchor.set(0.5);
    sprite.x = 400;
    sprite.y = 300;
    return sprite;
  };

  const moveCharacterTo = (sprite: PIXI.Sprite, targetX: number, targetY: number) => {
    // 实现寻路和移动动画
    const speed = 2;
    const dx = targetX - sprite.x;
    const dy = targetY - sprite.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > 0) {
      sprite.x += (dx / distance) * speed;
      sprite.y += (dy / distance) * speed;
    }
  };

  return <div ref={canvasRef} className="map-view" />;
}
```

### 3. 武器挂点系统

**文件**: `client/src/components/WeaponAttachment.tsx`

```tsx
import { useEffect } from 'react';
import * as PIXI from 'pixi.js';

interface WeaponAttachmentProps {
  characterSprite: PIXI.Sprite;
  weaponType: 'sword' | 'spear' | 'staff' | 'blade';
  frame: number; // 动画帧
}

export function attachWeapon(props: WeaponAttachmentProps) {
  const { characterSprite, weaponType, frame } = props;

  // 从配置获取挂点位置
  const socketData = getWeaponSocket(weaponType, frame);

  // 创建武器精灵
  const weaponSprite = new PIXI.Sprite(
    PIXI.Texture.from(`/assets/weapons/${weaponType}.png`)
  );

  // 设置挂点位置
  weaponSprite.anchor.set(0.5);
  weaponSprite.x = characterSprite.x + socketData.x;
  weaponSprite.y = characterSprite.y + socketData.y;
  weaponSprite.rotation = socketData.rotation * (Math.PI / 180);

  return weaponSprite;
}

function getWeaponSocket(weaponType: string, frame: number) {
  const sockets = {
    sword: { x: 10, y: -20, rotation: -45 },
    spear: { x: 15, y: -25, rotation: -30 },
    staff: { x: 8, y: -30, rotation: -60 },
    blade: { x: 12, y: -18, rotation: -50 },
  };

  return sockets[weaponType] || sockets.sword;
}
```

### 4. 降魔页面

**文件**: `client/src/pages/ExorcismPage.tsx`

```tsx
import { useState, useEffect } from 'react';
import { useGetExorcismProgressQuery, useStartExorcismBattleMutation } from '../store/api';

export default function ExorcismPage() {
  const { data: progress } = useGetExorcismProgressQuery();
  const [startBattle] = useStartExorcismBattleMutation();

  const handleStartBattle = async () => {
    const result = await startBattle().unwrap();
    if (result.canStart) {
      // 进入战斗
      navigateToBattle(result.monsters);
    } else {
      alert(result.reason);
    }
  };

  return (
    <div className="exorcism-page">
      <h1>降魔任务</h1>

      <div className="progress-display">
        <p>已完成轮数: {progress?.completedRounds} / 3</p>
        <p>当前轮次战斗: {progress?.currentRoundBattles} / 10</p>
      </div>

      <div className="rounds">
        {[1, 2, 3].map(round => (
          <div key={round} className="round-card">
            <h3>第 {round} 轮</h3>
            <p>经验: {500 * Math.pow(2, round - 1)}</p>
            <p>金币: {200 * Math.pow(2, round - 1)}</p>
            {progress?.completedRounds >= round && (
              <button>领取奖励</button>
            )}
          </div>
        ))}
      </div>

      <button
        onClick={handleStartBattle}
        disabled={progress?.isCompleted}
      >
        开始战斗
      </button>
    </div>
  );
}
```

## 🚀 启动流程

### 1. 后端启动

```bash
cd backend
npm install
npm run start:dev
```

后端将运行在 `http://localhost:3000`

### 2. 前端启动

```bash
cd client
npm install
npm run dev
```

前端将运行在 `http://localhost:5173`

### 3. 数据库

确保 MongoDB 和 Redis 正在运行：
- MongoDB: `localhost:27017`
- Redis: `localhost:6379`

## ✅ 验收流程

1. **注册账号**
   - 访问 `http://localhost:5173`
   - 注册新账号

2. **创建角色**
   - 选择种族（凡民/上仙/地魔）
   - 选择性别（男/女）
   - 选择门派（9个门派之一）
   - 自定义外观（发型、发色、脸型）
   - 输入角色名

3. **进入地图**
   - 看到角色站在门派地图上
   - 点击地面，角色移动
   - 可以看到武器挂在角色身上

4. **野外战斗**
   - 在地图上遇敌
   - 进入回合制战斗
   - 怒气条随战斗增加
   - 怒气满100可释放必杀技

5. **降魔任务**
   - 打开降魔页面
   - 开始第1轮战斗（10场）
   - 完成后领取奖励
   - 继续第2、3轮

6. **装备系统**
   - 打开装备页面
   - 更换武器
   - 看到角色身上的武器外观改变
   - 攻击动作带对应特效（剑-斩击/枪-突刺/刀-横扫/杖-法术）

7. **升级**
   - 战斗获得经验
   - 角色升级
   - 属性自动增长

## 📊 数据统计

- **种族**: 3个（凡民、上仙、地魔）
- **性别**: 2个（男、女）
- **角色贴图**: 18个（3种族 × 2性别 × 3造型）
- **门派**: 9个
- **门派地图**: 9个
- **怪物**: 10+种
- **武器类型**: 4种
- **阵型**: 9种
- **必杀技**: 9个（每门派1个）

## 🎯 下一步开发建议

1. **优先级 P0** (核心功能)
   - 完善角色创建流程
   - 实现地图移动系统
   - 集成怒气与必杀技

2. **优先级 P1** (重要功能)
   - 降魔任务完整流程
   - 武器挂点显示
   - 阵型系统

3. **优先级 P2** (增强功能)
   - 宠物双修系统
   - 坐骑系统
   - 社交系统

4. **优先级 P3** (优化)
   - 战斗特效优化
   - UI/UX 改进
   - 性能优化
