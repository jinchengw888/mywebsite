# 🎮 2D 角色精灵系统使用指南

## 📋 概述

本系统实现了梦幻西游风格的 2D 动画角色，包含完整的精灵图生成、动画控制和等距地图集成。

---

## 🎨 特性

### 1. 角色精灵生成器
- **Canvas 绘制**：使用 Canvas API 动态生成角色精灵
- **梦幻西游风格**：卡通风格，柔和色彩
- **4个门派**：天玄宗、剑心派、灵音阁、幽冥殿
- **完整精灵图**：包含所有动画帧的精灵表

### 2. 动画系统
- **3种动画状态**：
  - 🧘 **待机 (idle)**：4帧呼吸动画
  - 🚶 **行走 (walk)**：4帧行走循环
  - ⚔️ **攻击 (attack)**：2帧攻击动作

- **4个方向**：
  - ↓ 向下 (down)
  - ← 向左 (left)
  - → 向右 (right)
  - ↑ 向上 (up)

### 3. 等距地图集成
- **格子移动**：保留原有的 tile-based 移动逻辑
- **碰撞检测**：地图边界检测
- **点击移动**：鼠标点击目标位置自动寻路
- **键盘控制**：WASD 或方向键控制移动

---

## 📦 文件结构

```
client/src/
├── utils/
│   ├── CharacterSpriteGenerator.ts  # 精灵图生成器
│   └── AnimationController.ts       # 动画控制器
├── components/
│   ├── CharacterSprite.tsx          # 角色精灵组件
│   └── IsometricMapWithCharacter.tsx # 等距地图组件
└── pages/
    └── CharacterSpriteDemo.tsx      # 演示页面
```

---

## 🚀 快速开始

### 1. 访问演示页面

```
http://localhost:5173/sprite-demo
```

### 2. 基本使用

#### 使用角色精灵组件

```tsx
import CharacterSprite from '../components/CharacterSprite';

function MyComponent() {
  return (
    <CharacterSprite
      sect="tianxuan"      // 门派：tianxuan, jianxin, lingyin, youming
      animation="walk"     // 动画：idle, walk, attack
      direction="down"     // 方向：down, left, right, up
      scale={2}           // 缩放比例
    />
  );
}
```

#### 使用等距地图组件

```tsx
import IsometricMapWithCharacter from '../components/IsometricMapWithCharacter';

function GameMap() {
  return (
    <IsometricMapWithCharacter
      sect="tianxuan"
      mapWidth={10}
      mapHeight={10}
    />
  );
}
```

---

## 🎯 核心 API

### CharacterSpriteGenerator

```typescript
// 创建生成器
const generator = new CharacterSpriteGenerator(64); // 64x64 帧大小

// 生成精灵图
const spriteSheet = generator.generateSpriteSheet(config);

// 导出为 PNG
const dataUrl = generator.exportAsPNG();

// 导出为 Blob
const blob = await generator.exportAsBlob();
```

### AnimationController

```typescript
// 创建控制器
const controller = new AnimationController(spriteSheet, 64);

// 播放动画
controller.play('walk', 'down');

// 更新动画（在游戏循环中调用）
controller.update(deltaTime);

// 渲染当前帧
controller.render(ctx, x, y, scale);

// 获取当前状态
const state = controller.getState();
// { animation: 'walk', direction: 'down', frame: 2 }
```

---

## 🎨 自定义角色外观

### 修改门派配置

```typescript
import { CHARACTER_PRESETS } from '../utils/CharacterSpriteGenerator';

// 添加新门派
CHARACTER_PRESETS.custom = {
  skinColor: '#ffd5b4',      // 皮肤颜色
  hairColor: '#2c3e50',      // 头发颜色
  clothColor: '#667eea',     // 衣服颜色
  pantsColor: '#4a5568',     // 裤子颜色
  accentColor: '#f39c12',    // 强调色
  outlineColor: '#1a202c',   // 轮廓颜色
  sectIcon: '⚡'             // 门派图标
};
```

---

## 🗺️ 等距地图控制

### 键盘控制

- **方向键** 或 **WASD**：移动角色
- **空格键**：攻击动作

### 鼠标控制

- **点击地图**：角色自动移动到目标位置

### 编程控制

```typescript
// 在组件中获取控制器引用
const [controller, setController] = useState<AnimationController | null>(null);

<CharacterSprite
  sect="tianxuan"
  onSpriteReady={(ctrl) => setController(ctrl)}
/>

// 手动控制动画
controller?.play('attack', 'right');
```

---

## 📊 精灵图布局

精灵图采用 8x5 的网格布局（64x64 每帧）：

```
行0: 向下待机(4帧) + 向下行走(4帧)
行1: 向左待机(4帧) + 向左行走(4帧)
行2: 向右待机(4帧) + 向右行走(4帧)
行3: 向上待机(4帧) + 向上行走(4帧)
行4: 攻击动画(8帧，4个方向各2帧)
```

总尺寸：512x320 像素

---

## 🎭 动画帧率

- **待机动画**：4 FPS（慢速呼吸）
- **行走动画**：8 FPS（流畅移动）
- **攻击动画**：10 FPS（快速攻击）

---

## 🔧 性能优化

### 1. 精灵图缓存

```typescript
// 生成一次，多次使用
const spriteSheet = useMemo(() => {
  const generator = new CharacterSpriteGenerator(64);
  return generator.generateSpriteSheet(config);
}, [config]);
```

### 2. 动画更新优化

```typescript
// 使用 requestAnimationFrame
const animate = (currentTime: number) => {
  const deltaTime = currentTime - lastTime;
  controller.update(deltaTime);
  // ...
  requestAnimationFrame(animate);
};
```

### 3. Canvas 渲染优化

```typescript
// 只在需要时清空和重绘
if (needsRedraw) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  controller.render(ctx, x, y, scale);
}
```

---

## 🎮 游戏集成示例

### 在游戏主界面中使用

```tsx
import { useState, useEffect } from 'react';
import { AnimationController } from '../utils/AnimationController';

function GameScene() {
  const [playerPos, setPlayerPos] = useState({ x: 5, y: 5 });
  const [controller, setController] = useState<AnimationController | null>(null);

  const handleMove = (direction: Direction) => {
    controller?.play('walk', direction);
    // 更新位置逻辑...
    setTimeout(() => {
      controller?.play('idle', direction);
    }, 200);
  };

  return (
    <div>
      <IsometricMapWithCharacter
        sect="tianxuan"
        mapWidth={15}
        mapHeight={15}
      />
    </div>
  );
}
```

---

## 🐛 常见问题

### Q: 角色显示模糊？
A: 添加 CSS 样式：
```css
canvas {
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}
```

### Q: 动画不流畅？
A: 检查帧率设置和 deltaTime 计算是否正确。

### Q: 如何添加新动画？
A: 在 `CharacterSpriteGenerator` 中添加新的绘制方法，并在 `AnimationController` 中注册动画定义。

---

## 📝 TODO

- [ ] 添加更多动画状态（跳跃、受伤、死亡）
- [ ] 支持装备外观变化
- [ ] 添加粒子效果（攻击特效）
- [ ] 实现 A* 寻路算法
- [ ] 支持多角色同屏显示
- [ ] 添加阴影和光照效果

---

## 🎉 完成！

现在你已经拥有了一个完整的 2D 角色动画系统！

访问 `http://localhost:5173/sprite-demo` 查看演示效果。

**祝你游戏开发愉快！** 🚀✨
