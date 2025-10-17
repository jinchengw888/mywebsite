# 🗺️ 真实2D素材地图系统使用指南

## 📋 概述

本系统实现了完整的2D幻想世界，包含真实的地图贴图、装饰物和动画角色，完全替换了原有的占位图形。

---

## ✨ 核心特性

### 1. 真实地图贴图
- ✅ **5种地形类型**：草地、道路、水域、石地、泥土
- ✅ **每种4个变体**：增加视觉多样性
- ✅ **纹理细节**：草丛、石板、水波纹等
- ✅ **光影效果**：高光、阴影、渐变

### 2. 丰富的装饰物
- 🌳 **树木**：3层树冠，树叶细节
- 🏠 **房屋**：墙体、屋顶、门窗
- 💡 **路灯**：灯柱、灯罩、光晕效果
- 🚧 **栅栏**：木质栅栏，尖顶设计
- 🌸 **花朵**：5瓣花朵，多种颜色
- 🪨 **石头**：不规则形状，纹理细节

### 3. 动画角色系统
- 👤 **梦幻西游风格**：卡通角色设计
- 🎬 **完整动画**：待机、行走、攻击
- 🧭 **4个方向**：上下左右
- 🎨 **4个门派**：不同颜色和图标

---

## 🎮 快速开始

### 访问演示页面
```
http://localhost:5173/sprite-demo
```

### 操作流程

1. **进入演示页面** → 看到角色编辑器

2. **点击"在地图中查看"** → 进入游戏场景

3. **默认显示真实素材地图**：
   - 🌳 树木和建筑
   - 🗺️ 多种地形
   - 💡 路灯和装饰
   - 👤 动画角色

4. **切换地图模式**：
   - 点击"切换到基础地图"查看简单版本
   - 点击"切换到真实素材"返回完整版本

5. **控制角色**：
   - **WASD** 或 **方向键** - 移动
   - **空格键** - 攻击
   - **鼠标点击** - 移动到目标位置
   - **水域无法通行**

---

## 🎨 地图元素

### 地形类型

#### 1. 草地 (Grass)
```
颜色：绿色系 (#7cb342 - #aed581)
特点：草丛纹理，自然过渡
用途：主要地形，可行走
装饰：树木、花朵、石头
```

#### 2. 道路 (Road)
```
颜色：棕色系 (#bcaaa4 - #795548)
特点：石板纹理，平整路面
用途：连接区域，快速通行
装饰：路灯
```

#### 3. 水域 (Water)
```
颜色：蓝色系 (#4fc3f7 - #039be5)
特点：水波纹，径向渐变
用途：障碍物，无法通行
装饰：无
```

#### 4. 石地 (Stone)
```
颜色：灰色系 (#90a4ae - #546e7a)
特点：裂纹纹理，坚硬质感
用途：特殊区域，可行走
装饰：石头
```

#### 5. 泥土 (Dirt)
```
颜色：棕色系 (#a1887f - #6d4c41)
特点：颗粒纹理，粗糙表面
用途：过渡地形，可行走
装饰：无
```

### 装饰物类型

#### 1. 树木 (Tree)
```
尺寸：1.5x2 格子
特点：
- 棕色树干
- 3层绿色树冠
- 树叶细节点缀
- 深色轮廓
位置：草地上
```

#### 2. 房屋 (House)
```
尺寸：2x2.5 格子
特点：
- 橙色墙体
- 红色瓦片屋顶
- 木质门和蓝色窗户
- 门把手细节
位置：固定位置 (3, 3)
```

#### 3. 路灯 (Lamp)
```
尺寸：0.5x1.5 格子
特点：
- 灰色灯柱
- 黄色灯罩
- 光晕效果
- 高光细节
位置：道路旁
```

#### 4. 栅栏 (Fence)
```
尺寸：1x0.8 格子
特点：
- 木质材质
- 3根栅栏柱
- 尖顶设计
- 横杆连接
位置：围栏区域
```

#### 5. 花朵 (Flower)
```
尺寸：0.4x0.6 格子
特点：
- 绿色花茎
- 5瓣花朵
- 粉色系颜色
- 黄色花心
位置：草地上随机
```

#### 6. 石头 (Rock)
```
尺寸：0.6x0.5 格子
特点：
- 灰色不规则形状
- 纹理细节
- 高光效果
位置：草地和石地上
```

---

## 🔧 技术实现

### 资源管理系统

```typescript
import { AssetManager } from '../utils/AssetManager';

// 创建资源管理器
const assetManager = new AssetManager(64); // 64x64 tile size

// 获取地砖资源
const grassAsset = assetManager.getTileAsset('grass');

// 获取装饰物资源
const treeAsset = assetManager.getDecoAsset('tree');

// 获取所有类型
const allTiles = assetManager.getAllTileTypes();
const allDecos = assetManager.getAllDecoTypes();
```

### 地图数据结构

```typescript
interface MapTile {
  type: TileType;           // 地形类型
  variant: number;          // 变体 (0-3)
  deco?: {                  // 装饰物（可选）
    type: DecoType;
    offsetX?: number;       // X偏移
    offsetY?: number;       // Y偏移
  };
}

// 地图数据
const mapData: MapTile[][] = [
  [
    { type: 'grass', variant: 0, deco: { type: 'tree' } },
    { type: 'road', variant: 1 },
    { type: 'water', variant: 2 },
    // ...
  ],
  // ...
];
```

### 渲染流程

```typescript
// 1. 绘制地砖
for (let y = 0; y < mapHeight; y++) {
  for (let x = 0; x < mapWidth; x++) {
    const tile = mapData[y][x];
    const screenPos = tileToScreen(x, y);
    
    // 绘制地砖
    drawTileWithAsset(ctx, screenPos.x, screenPos.y, tile);
    
    // 绘制装饰物
    if (tile.deco) {
      drawDecoration(ctx, screenPos.x, screenPos.y, tile.deco);
    }
  }
}

// 2. 绘制角色
drawCharacter(ctx, characterPos);
```

---

## 🎯 使用示例

### 在游戏中集成

```tsx
import EnhancedIsometricMap from '../components/EnhancedIsometricMap';

function GameWorld() {
  return (
    <EnhancedIsometricMap
      sect="tianxuan"      // 角色门派
      mapWidth={15}        // 地图宽度
      mapHeight={15}       // 地图高度
    />
  );
}
```

### 自定义地图生成

```typescript
// 创建自定义地图
const generateCustomMap = () => {
  const map: MapTile[][] = [];
  
  for (let y = 0; y < height; y++) {
    map[y] = [];
    for (let x = 0; x < width; x++) {
      // 自定义地形逻辑
      let type: TileType = 'grass';
      
      if (x === 0 || y === 0 || x === width - 1 || y === height - 1) {
        type = 'water'; // 边界是水域
      } else if ((x + y) % 5 === 0) {
        type = 'road'; // 每5格一条路
      }
      
      map[y][x] = {
        type,
        variant: Math.floor(Math.random() * 4),
        deco: Math.random() < 0.1 ? { type: 'tree' } : undefined
      };
    }
  }
  
  return map;
};
```

---

## 🎨 自定义素材

### 添加新地形类型

```typescript
// 在 AssetManager.ts 中添加

// 1. 扩展类型
export type TileType = 'grass' | 'road' | 'water' | 'stone' | 'dirt' | 'sand';

// 2. 添加绘制方法
private drawSandTile(ctx: CanvasRenderingContext2D, variant: number, width: number, height: number) {
  const baseColors = ['#f4e4c1', '#e8d4a8', '#dcc48f', '#d0b476'];
  const darkColors = ['#c9a86a', '#bd9c5e', '#b19052', '#a58446'];
  
  const gradient = ctx.createLinearGradient(0, -height / 2, 0, height / 2);
  gradient.addColorStop(0, baseColors[variant]);
  gradient.addColorStop(1, darkColors[variant]);
  
  ctx.fillStyle = gradient;
  ctx.fill();
  
  // 沙粒纹理
  ctx.fillStyle = darkColors[variant];
  for (let i = 0; i < 10; i++) {
    const x = (Math.random() - 0.5) * width * 0.6;
    const y = (Math.random() - 0.5) * height * 0.6;
    ctx.beginPath();
    ctx.arc(x, y, 1, 0, Math.PI * 2);
    ctx.fill();
  }
}

// 3. 在 drawTile 中添加 case
case 'sand':
  this.drawSandTile(ctx, variant, width, height);
  break;
```

### 添加新装饰物

```typescript
// 1. 扩展类型
export type DecoType = 'tree' | 'house' | 'lamp' | 'fence' | 'flower' | 'rock' | 'bush';

// 2. 添加绘制方法
private drawBush(ctx: CanvasRenderingContext2D, width: number, height: number) {
  // 灌木丛
  ctx.fillStyle = '#66bb6a';
  ctx.beginPath();
  ctx.ellipse(0, -height * 0.5, width * 0.4, height * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.strokeStyle = '#2e7d32';
  ctx.lineWidth = 2;
  ctx.stroke();
  
  // 叶子细节
  ctx.fillStyle = '#81c784';
  for (let i = 0; i < 3; i++) {
    const angle = (i / 3) * Math.PI * 2;
    const x = Math.cos(angle) * width * 0.2;
    const y = -height * 0.5 + Math.sin(angle) * height * 0.15;
    ctx.beginPath();
    ctx.arc(x, y, width * 0.1, 0, Math.PI * 2);
    ctx.fill();
  }
}

// 3. 在 drawDecoration 中添加 case
case 'bush':
  this.drawBush(ctx, width, height);
  break;
```

---

## 📊 性能优化

### 1. 资源缓存

```typescript
// 资源只生成一次
const assetManager = useMemo(() => {
  return new AssetManager(64);
}, []);
```

### 2. 视口裁剪

```typescript
// 只渲染可见区域
const visibleTiles = getVisibleTiles(cameraX, cameraY, viewportWidth, viewportHeight);

for (const tile of visibleTiles) {
  drawTile(ctx, tile);
}
```

### 3. 分层渲染

```typescript
// 地形层（静态，可缓存）
const terrainCanvas = document.createElement('canvas');
drawTerrain(terrainCanvas.getContext('2d'));

// 装饰物层
drawDecorations(ctx);

// 角色层（动态）
drawCharacters(ctx);
```

---

## 🎊 完整功能清单

### ✅ 已实现

- [x] 5种地形类型（草地、道路、水域、石地、泥土）
- [x] 每种地形4个变体
- [x] 6种装饰物（树木、房屋、路灯、栅栏、花朵、石头）
- [x] 纹理细节和光影效果
- [x] 等距视角渲染
- [x] 碰撞检测（水域不可通行）
- [x] 动画角色集成
- [x] 键盘和鼠标控制
- [x] 地图图例显示

### 🚀 可扩展

- [ ] 更多地形类型（沙漠、雪地、岩浆）
- [ ] 更多装饰物（桥梁、喷泉、雕像）
- [ ] 动态装饰物（旋转的风车、飘动的旗帜）
- [ ] 天气效果（雨、雪、雾）
- [ ] 昼夜循环
- [ ] 小地图显示
- [ ] 多层地图（地面、空中）

---

## 📖 API 文档

### AssetManager

```typescript
class AssetManager {
  constructor(tileSize: number = 64);
  
  // 获取地砖资源
  getTileAsset(type: TileType): TileAsset | undefined;
  
  // 获取装饰物资源
  getDecoAsset(type: DecoType): DecoAsset | undefined;
  
  // 获取所有类型
  getAllTileTypes(): TileType[];
  getAllDecoTypes(): DecoType[];
}
```

### EnhancedIsometricMap

```typescript
interface EnhancedIsometricMapProps {
  sect?: string;        // 角色门派
  mapWidth?: number;    // 地图宽度
  mapHeight?: number;   // 地图高度
}
```

---

## 🎉 总结

你现在拥有的是一个**完整的2D幻想世界**：

✅ **真实的地图贴图**（不是几何方块）  
✅ **丰富的装饰物**（树木、建筑、路灯等）  
✅ **动画角色系统**（梦幻西游风格）  
✅ **完整的交互**（移动、攻击、碰撞）  
✅ **可扩展架构**（易于添加新素材）  

**立即访问 `/sprite-demo` 查看完整效果！** 🗺️👤✨
