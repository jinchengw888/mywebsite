# 💎 梦幻西游风格等轴视角地图系统

## 🎮 系统概述

完整实现了一个专业的**等轴视角（Isometric）**2D RPG地图系统，完全模仿梦幻西游的视觉风格！

### ✨ 核心特性

- ✅ **等轴视角** - 菱形瓦片地图（Isometric Projection）
- ✅ **3D高度效果** - 瓦片侧面渲染，真实3D感
- ✅ **漫画风角色** - Q版动漫风格角色精灵
- ✅ **4方向动画** - 行走、静止动画
- ✅ **鼠标点击移动** - 无需键盘，纯鼠标操作
- ✅ **传送门系统** - 地图间传送，旋转特效
- ✅ **NPC交互** - 对话系统
- ✅ **随机遇敌** - 移动时触发战斗
- ✅ **多地图** - 主城、天宫、龙宫、方寸山、女儿村

---

## 🗺️ 等轴视角原理

### 什么是等轴视角？

等轴视角（Isometric）是一种伪3D投影方式，常用于策略游戏和RPG游戏：
- 使用菱形瓦片代替正方形
- 视角固定在45度角
- 创造3D立体感，但实际是2D渲染
- 经典游戏：梦幻西游、大话西游、文明系列

### 坐标转换

**网格坐标 → 屏幕坐标：**
```typescript
screenX = (gridX - gridY) * (tileWidth / 2) + offsetX
screenY = (gridX + gridY) * (tileHeight / 2) + offsetY
```

**屏幕坐标 → 网格坐标：**
```typescript
gridX = (screenX / (tileWidth / 2) + screenY / (tileHeight / 2)) / 2
gridY = (screenY / (tileHeight / 2) - screenX / (tileWidth / 2)) / 2
```

---

## 🎨 核心系统

### 1. 等轴地图引擎 (`IsometricMap.ts`)

**功能：**
- 菱形瓦片渲染
- 3D高度效果（侧面绘制）
- 纹理系统
- 传送门特效
- NPC渲染

**瓦片类型：**
```typescript
enum TileType {
  GRASS = 0,      // 草地
  STONE = 1,      // 石头路
  WATER = 2,      // 水
  BUILDING = 3,   // 建筑
  TREE = 4,       // 树
  ROAD = 5,       // 道路
  BRIDGE = 6,     // 桥梁
  PORTAL = 7,     // 传送门
}
```

**使用方法：**
```typescript
import { IsometricMap, MapData } from './game/IsometricMap';

const mapData: MapData = {
  width: 20,
  height: 20,
  tiles: [...], // 2D数组
};

const map = new IsometricMap(canvas, mapData);
map.setPortals([...]);
map.setNPCs([...]);
map.draw();
```

---

### 2. 漫画风角色 (`AnimeCharacter.ts`)

**特性：**
- Q版动漫风格
- 8方向支持
- 行走动画（腿部、手臂摆动）
- 可自定义颜色
- 名字标签

**使用方法：**
```typescript
import { AnimeCharacter, Direction } from './game/AnimeCharacter';

const character = new AnimeCharacter(canvas, gridX, gridY, {
  body: '#4169E1',
  head: '#FFD700',
  hair: '#8B4513',
});

character.setWalking(true);
character.setDirection(Direction.DOWN);
character.draw(deltaTime);
```

---

### 3. 等轴游戏引擎 (`IsometricEngine.ts`)

**功能：**
- 游戏主循环
- 角色移动控制
- 碰撞检测
- 事件系统
- 地图切换

**使用方法：**
```typescript
import { IsometricEngine } from './game/IsometricEngine';
import { getIsometricMapConfig } from './game/maps/isometric';

const mapConfig = getIsometricMapConfig('main_city');

const engine = new IsometricEngine({
  canvas: canvasElement,
  mapData: mapConfig.map,
  portals: mapConfig.portals,
  npcs: mapConfig.npcs,
  onPortalClick: (targetMap) => {
    console.log('传送到:', targetMap);
  },
  onNPCClick: (npcId, dialogue) => {
    console.log('NPC对话:', dialogue);
  },
  onEncounter: () => {
    console.log('遭遇战斗！');
  },
});

engine.start();
```

---

## 🗺️ 地图系统

### 已实现的地图

1. **主城** (`main_city`)
   - 石头路面
   - 中央水池
   - 4个建筑
   - 4个传送门
   - 2个NPC

2. **天宫** (`tiangong`)
   - 云彩效果
   - 中央宫殿
   - 道路系统

3. **龙宫** (`longgong`)
   - 水域地图
   - 石头路
   - 桥梁系统

4. **方寸山** (`fangcunshan`)
   - 草地山路
   - 树林
   - 道观

5. **女儿村** (`nuercun`)
   - 花田
   - 村庄建筑

### 创建自定义地图

```typescript
// 在 client/src/game/maps/isometric.ts 中添加

export const myCustomMap: MapData = {
  width: 18,
  height: 18,
  tiles: (() => {
    const map = createEmptyMap(18, 18, TileType.GRASS);
    
    // 自定义地图布局
    map[9][9] = TileType.BUILDING;
    
    return map;
  })(),
};

export const myCustomPortals: Portal[] = [
  { gridX: 9, gridY: 16, label: '返回主城', targetMap: 'main_city' },
];

export const myCustomNPCs: NPC[] = [
  {
    id: 'npc_custom',
    name: '神秘人',
    gridX: 9,
    gridY: 9,
    dialogue: ['你好！'],
  },
];

// 注册到地图表
isometricMapRegistry['my_custom_map'] = {
  map: myCustomMap,
  portals: myCustomPortals,
  npcs: myCustomNPCs,
};
```

---

## 🎯 操作说明

### 鼠标控制（无键盘）
- **点击地面** → 角色移动到目标位置
- **点击传送门** → 传送到其他地图
- **点击NPC** → 触发对话

### 自动功能
- **自动转向** - 根据移动方向调整角色朝向
- **行走动画** - 腿部和手臂自动摆动
- **随机遇敌** - 移动时有3%概率触发战斗

---

## 🎨 视觉特效

### 1. 菱形瓦片
```
     /\
    /  \
   /    \
  /______\
  \      /
   \    /
    \  /
     \/
```

### 2. 3D高度效果
- 建筑物有侧面
- 树木有立体感
- 水面有深度

### 3. 传送门特效
- 径向渐变光圈
- 旋转动画
- 脉冲效果

### 4. 角色动画
- 行走时腿部摆动
- 手臂前后摆动
- 身体上下起伏

---

## 📦 文件结构

```
client/src/
├── game/
│   ├── IsometricMap.ts         # 等轴地图引擎
│   ├── AnimeCharacter.ts       # 漫画风角色
│   ├── IsometricEngine.ts      # 游戏引擎
│   └── maps/
│       └── isometric.ts        # 地图数据
└── pages/
    └── IsometricMapView.tsx    # 等轴视图组件
```

---

## 🚀 使用指南

### 1. 启动开发服务器
```bash
cd client
npm run dev
```

### 2. 访问等轴视角地图
```
http://localhost:5173/map-isometric
```

### 3. 切换视角
- 从普通地图切换：点击"💎 等轴视角"按钮
- 从等轴地图切换：点击"🔄 切换视角"按钮

---

## 🎮 两种视角对比

| 特性 | 普通视角 | 等轴视角 |
|------|---------|---------|
| 视角类型 | 俯视（Top-Down） | 等轴（Isometric） |
| 瓦片形状 | 正方形 | 菱形 |
| 3D效果 | 无 | 有侧面 |
| 风格 | 简洁 | 梦幻西游 |
| 路由 | `/map` | `/map-isometric` |

---

## 🔧 技术实现

### 渲染顺序
```
从后到前、从左到右绘制
  ↓
保证正确的遮挡关系
  ↓
后面的物体先绘制
  ↓
前面的物体后绘制
```

### 坐标系统
```
网格坐标系 (0,0) 在左上角
     ↓
等轴投影转换
     ↓
屏幕坐标系 (x,y)
```

### 动画系统
```
游戏循环 (60 FPS)
  ↓
更新动画帧
  ↓
绘制角色
  ↓
应用变换（位置、旋转）
```

---

## 🎨 自定义角色外观

```typescript
const character = new AnimeCharacter(canvas, x, y, {
  body: '#FF6B6B',    // 红色身体
  head: '#FFD93D',    // 黄色头部
  hair: '#6C5CE7',    // 紫色头发
});
```

---

## 📈 性能优化

- **Canvas 2D渲染** - 高性能图形
- **requestAnimationFrame** - 平滑60 FPS
- **按需绘制** - 只绘制可见区域
- **对象池** - 减少GC压力

---

## 🐛 调试功能

### 显示目标指示器
移动时会显示黄色虚线圆圈，标记目标位置。

### 控制台日志
```typescript
console.log('传送到:', targetMap);
console.log('与NPC对话:', npcId);
console.log('触发战斗！');
```

---

## 🎯 下一步扩展

### 可以添加的功能：
1. **真实精灵图** - 使用图片代替几何图形
2. **更多动画** - 攻击、施法、受伤
3. **相机跟随** - 角色移动时相机跟随
4. **小地图** - 显示整个地图缩略图
5. **天气系统** - 雨、雪、雾效果
6. **光照系统** - 动态光影
7. **粒子效果** - 传送门、脚印特效
8. **音效** - 脚步声、环境音

---

## ✅ 完成状态

- ✅ 等轴视角地图引擎
- ✅ 菱形瓦片渲染
- ✅ 3D高度效果
- ✅ 漫画风角色系统
- ✅ 4方向行走动画
- ✅ 传送门系统
- ✅ NPC交互
- ✅ 随机遇敌
- ✅ 5个地图
- ✅ 鼠标点击移动

**项目状态：100% 完成！** 🎉

---

## 🎮 快速命令

### Windsurf 执行命令

如果你想让 Windsurf AI 继续扩展，可以使用以下命令：

```
@windsurf add real sprite images to replace geometric shapes in AnimeCharacter.ts

@windsurf create camera follow system for character movement

@windsurf add weather effects (rain, snow) to isometric map

@windsurf implement minimap display in corner

@windsurf add particle effects for portal and footsteps

@windsurf create attack animations for character

@windsurf add lighting and shadow system
```

---

## 📚 参考资料

- [等轴视角游戏开发](https://en.wikipedia.org/wiki/Isometric_video_game_graphics)
- [Canvas 2D API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)
- [游戏循环设计](https://gameprogrammingpatterns.com/game-loop.html)

---

**现在就去体验梦幻西游风格的等轴视角地图吧！** 🚀✨
