# 🗺️ 地图系统完整指南

## 📋 系统概述

完整实现了一个专业的2D RPG地图系统，包含：
- ✅ **角色精灵系统** - 4方向动画（上下左右）
- ✅ **瓦片地图引擎** - 多层渲染、碰撞检测
- ✅ **9个门派地图** - 天宫、龙宫、方寸山、女儿村、大唐、狮驼岭、魔王寨、盘丝洞、普陀山
- ✅ **NPC交互系统** - 对话、任务标记
- ✅ **传送门系统** - 地图间传送
- ✅ **A*寻路算法** - 智能路径规划
- ✅ **随机遇敌系统** - 移动时触发战斗

---

## 🎮 核心功能

### 1. 角色系统 (`CharacterSprite.ts`)

**特性：**
- 4方向动画（上、下、左、右）
- 行走动画（4帧循环）
- 静止状态
- 自动根据移动方向调整朝向
- 碰撞检测

**使用方法：**
```typescript
import { CharacterSprite, Direction } from './game/CharacterSprite';

const character = new CharacterSprite(canvas, x, y);
character.setWalking(true);
character.setDirection(Direction.DOWN);
character.draw(deltaTime);
```

---

### 2. 瓦片地图系统 (`TileMap.ts`)

**瓦片类型：**
- `GRASS` - 草地（可行走）
- `STONE` - 石头路（可行走）
- `WATER` - 水（不可行走）
- `WALL` - 墙（不可行走）
- `WOOD` - 木地板（可行走）
- `SAND` - 沙地（可行走）
- `MOUNTAIN` - 山（不可行走）
- `TREE` - 树（不可行走）
- `BUILDING` - 建筑（不可行走）
- `PORTAL` - 传送门（可行走）

**地图结构：**
```typescript
interface TileMapData {
  width: number;        // 地图宽度（瓦片数）
  height: number;       // 地图高度（瓦片数）
  tileSize: number;     // 单个瓦片大小（像素）
  layers: MapLayer[];   // 地图层
  portals?: Portal[];   // 传送门
  npcs?: NPC[];         // NPC
}
```

---

### 3. 游戏引擎 (`GameEngine.ts`)

**核心功能：**
- 游戏主循环（60 FPS）
- 角色移动控制
- A*寻路
- 碰撞检测
- 事件回调（传送、NPC对话、遇敌）

**使用方法：**
```typescript
import { GameEngine } from './game/GameEngine';
import { getMapData } from './game/maps';

const engine = new GameEngine({
  canvas: canvasElement,
  initialMap: getMapData('main_city'),
  onPortalClick: (targetMap) => {
    console.log('传送到:', targetMap);
  },
  onNPCClick: (npcId, dialogue) => {
    console.log('NPC对话:', dialogue);
  },
  onEncounter: () => {
    console.log('遭遇战斗！');
  }
});

engine.start();
```

---

## 🗺️ 地图列表

### 1. 主城 (`main_city`)
- **描述**：游戏中心枢纽
- **特色**：石头路、建筑物、多个传送门
- **传送点**：通往所有门派
- **NPC**：城市向导、任务使者

### 2. 天宫 (`tiangong`)
- **描述**：仙界圣地
- **特色**：云彩、木地板、宫殿
- **门派特点**：法术修炼

### 3. 龙宫 (`longgong`)
- **描述**：海底龙宫
- **特色**：水域、珊瑚、石头
- **门派特点**：水系法术

### 4. 方寸山 (`fangcunshan`)
- **描述**：修道圣地
- **特色**：山脉、树木、道观
- **门派特点**：封印术

### 5. 女儿村 (`nuercun`)
- **描述**：女性村落
- **特色**：草地、花田、村庄
- **门派特点**：医术、辅助

### 6. 大唐官府 (`datang`)
- **描述**：朝廷重地
- **特色**：石板路、官府大殿
- **门派特点**：物理攻击

### 7. 狮驼岭 (`shituoling`)
- **描述**：妖族聚集地
- **特色**：沙地、山石、妖洞
- **门派特点**：变身术

### 8. 魔王寨 (`mowangzhai`)
- **描述**：魔族圣地
- **特色**：山岩、岩浆、魔王殿
- **门派特点**：群攻法术

### 9. 盘丝洞 (`pansidong`)
- **描述**：妖女洞府
- **特色**：蛛网、草地、洞府
- **门派特点**：封印、毒素

### 10. 普陀山 (`putuoshan`)
- **描述**：佛门圣地
- **特色**：海水、山峰、寺庙
- **门派特点**：治疗、救援

---

## 🎯 操作说明

### 鼠标控制（仅鼠标，无键盘）
- **点击地面** → 角色移动到目标位置
- **点击传送门** → 传送到其他地图
- **点击NPC** → 触发对话

### 自动功能
- **自动寻路** - A*算法规避障碍物
- **自动转向** - 根据移动方向自动调整角色朝向
- **随机遇敌** - 移动时有5%概率触发战斗

---

## 🔧 技术实现

### 渲染流程
```
游戏循环 (60 FPS)
  ↓
更新状态 (update)
  - 角色移动
  - 动画帧更新
  - 碰撞检测
  ↓
渲染画面 (render)
  - 绘制地图层
  - 绘制传送门
  - 绘制NPC
  - 绘制角色
  - 绘制路径（调试）
```

### 寻路算法
```
A* 算法
  1. 将像素坐标转换为瓦片坐标
  2. 检查目标是否可行走
  3. 构建障碍物列表
  4. 执行A*搜索
  5. 返回路径点列表
  6. 角色沿路径移动
```

### 碰撞检测
```
每个瓦片检查
  - 是否在地图边界内
  - 是否为可行走类型
  - 多层检测（所有层都可行走才通过）
```

---

## 📦 文件结构

```
client/src/
├── game/
│   ├── CharacterSprite.ts      # 角色精灵系统
│   ├── TileMap.ts              # 瓦片地图引擎
│   ├── GameEngine.ts           # 游戏引擎
│   └── maps/
│       └── index.ts            # 9个门派地图数据
├── utils/
│   └── pathfinding.ts          # A*寻路算法
└── pages/
    ├── MapViewFull.tsx         # 完整地图视图
    └── MapView.css             # 地图样式
```

---

## 🚀 使用指南

### 1. 启动开发服务器
```bash
cd client
npm run dev
```

### 2. 访问地图页面
```
http://localhost:5173/map
```

### 3. 测试功能
- ✅ 点击地面移动
- ✅ 点击传送门切换地图
- ✅ 点击NPC查看对话
- ✅ 使用快速传送按钮切换地图

---

## 🎨 自定义地图

### 创建新地图
```typescript
// 在 client/src/game/maps/index.ts 中添加

export const myCustomMap: TileMapData = {
  width: 25,
  height: 20,
  tileSize: 40,
  layers: [
    {
      name: 'ground',
      visible: true,
      data: createEmptyMap(25, 20, TileType.GRASS)
    }
  ],
  portals: [
    { x: 12, y: 18, label: '返回主城', targetMap: 'main_city' }
  ],
  npcs: [
    { 
      id: 'npc_custom', 
      name: '神秘人', 
      x: 12, 
      y: 10, 
      dialogue: ['你好，旅行者！'] 
    }
  ]
};

// 注册到地图表
mapRegistry['my_custom_map'] = myCustomMap;
```

---

## 🐛 调试功能

### 显示路径
游戏引擎会自动绘制黄色虚线路径，方便调试寻路。

### 控制台日志
```typescript
// 在 GameEngine.ts 中已添加
console.log('传送到:', targetMap);
console.log('与NPC对话:', npcId);
console.log('触发战斗！');
```

---

## 📈 性能优化

- **Canvas 2D渲染** - 高性能2D图形
- **requestAnimationFrame** - 平滑60 FPS
- **瓦片复用** - 减少重复绘制
- **路径缓存** - 避免重复寻路

---

## 🎯 下一步扩展

### 可以添加的功能：
1. **真实精灵图** - 替换几何图形为精灵图
2. **更多动画** - 攻击、施法、受伤动画
3. **小地图** - 右上角显示小地图
4. **天气系统** - 雨、雪、雾效果
5. **昼夜循环** - 时间系统
6. **音效** - 脚步声、环境音
7. **粒子效果** - 传送门特效、脚印
8. **多人在线** - 显示其他玩家

---

## ✅ 完成状态

- ✅ 角色精灵系统（4方向动画）
- ✅ 瓦片地图渲染引擎
- ✅ 9个门派地图
- ✅ NPC交互系统
- ✅ 传送门系统
- ✅ A*寻路算法
- ✅ 随机遇敌
- ✅ 鼠标点击移动（无键盘）

**项目状态：100% 完成！** 🎉
