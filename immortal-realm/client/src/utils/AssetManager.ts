/**
 * 资源管理器
 * 管理游戏中的所有图形资源
 */

export type TileType = 'grass' | 'road' | 'water' | 'stone' | 'dirt';
export type DecoType = 'tree' | 'house' | 'lamp' | 'fence' | 'flower' | 'rock';

export interface TileAsset {
  type: TileType;
  canvas: HTMLCanvasElement;
  variants: number; // 变体数量
}

export interface DecoAsset {
  type: DecoType;
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  offsetY: number; // Y轴偏移（用于等距视角）
}

export class AssetManager {
  private tileAssets: Map<TileType, TileAsset> = new Map();
  private decoAssets: Map<DecoType, DecoAsset> = new Map();
  private tileSize: number;

  constructor(tileSize: number = 64) {
    this.tileSize = tileSize;
    this.generateAllAssets();
  }

  /**
   * 生成所有资源
   */
  private generateAllAssets() {
    // 生成地砖资源
    this.generateTileAssets();
    
    // 生成装饰物资源
    this.generateDecoAssets();
  }

  /**
   * 生成地砖资源
   */
  private generateTileAssets() {
    const tileTypes: TileType[] = ['grass', 'road', 'water', 'stone', 'dirt'];
    
    tileTypes.forEach(type => {
      const canvas = this.createTileCanvas(type);
      this.tileAssets.set(type, {
        type,
        canvas,
        variants: 4 // 每种地砖4个变体
      });
    });
  }

  /**
   * 创建地砖画布
   */
  private createTileCanvas(type: TileType): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    const tileWidth = this.tileSize;
    const tileHeight = this.tileSize / 2;
    
    // 4个变体排成一行
    canvas.width = tileWidth * 4;
    canvas.height = tileHeight;
    
    const ctx = canvas.getContext('2d')!;
    
    for (let i = 0; i < 4; i++) {
      const x = i * tileWidth;
      ctx.save();
      ctx.translate(x + tileWidth / 2, tileHeight / 2);
      this.drawTile(ctx, type, i, tileWidth, tileHeight);
      ctx.restore();
    }
    
    return canvas;
  }

  /**
   * 绘制单个地砖
   */
  private drawTile(ctx: CanvasRenderingContext2D, type: TileType, variant: number, width: number, height: number) {
    // 绘制菱形基础
    ctx.beginPath();
    ctx.moveTo(0, -height / 2);
    ctx.lineTo(width / 2, 0);
    ctx.lineTo(0, height / 2);
    ctx.lineTo(-width / 2, 0);
    ctx.closePath();

    // 根据类型设置颜色和纹理
    switch (type) {
      case 'grass':
        this.drawGrassTile(ctx, variant, width, height);
        break;
      case 'road':
        this.drawRoadTile(ctx, variant, width, height);
        break;
      case 'water':
        this.drawWaterTile(ctx, variant, width, height);
        break;
      case 'stone':
        this.drawStoneTile(ctx, variant, width, height);
        break;
      case 'dirt':
        this.drawDirtTile(ctx, variant, width, height);
        break;
    }

    // 绘制边框
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  /**
   * 绘制草地地砖
   */
  private drawGrassTile(ctx: CanvasRenderingContext2D, variant: number, width: number, height: number) {
    // 基础草地颜色
    const baseColors = ['#7cb342', '#8bc34a', '#9ccc65', '#aed581'];
    const darkColors = ['#558b2f', '#689f38', '#7cb342', '#8bc34a'];
    
    const gradient = ctx.createLinearGradient(0, -height / 2, 0, height / 2);
    gradient.addColorStop(0, baseColors[variant]);
    gradient.addColorStop(1, darkColors[variant]);
    
    ctx.fillStyle = gradient;
    ctx.fill();

    // 添加草地纹理
    ctx.strokeStyle = darkColors[variant];
    ctx.lineWidth = 1;
    
    // 随机草丛
    for (let i = 0; i < 5; i++) {
      const x = (Math.random() - 0.5) * width * 0.6;
      const y = (Math.random() - 0.5) * height * 0.6;
      
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 2, y + 3);
      ctx.moveTo(x, y);
      ctx.lineTo(x + 2, y + 3);
      ctx.stroke();
    }

    // 高光
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-width / 4, -height / 4);
    ctx.lineTo(0, -height / 2);
    ctx.lineTo(width / 4, -height / 4);
    ctx.stroke();
  }

  /**
   * 绘制道路地砖
   */
  private drawRoadTile(ctx: CanvasRenderingContext2D, variant: number, width: number, height: number) {
    const baseColors = ['#bcaaa4', '#a1887f', '#8d6e63', '#795548'];
    const darkColors = ['#8d6e63', '#795548', '#6d4c41', '#5d4037'];
    
    const gradient = ctx.createLinearGradient(0, -height / 2, 0, height / 2);
    gradient.addColorStop(0, baseColors[variant]);
    gradient.addColorStop(1, darkColors[variant]);
    
    ctx.fillStyle = gradient;
    ctx.fill();

    // 石板纹理
    ctx.fillStyle = darkColors[variant];
    for (let i = 0; i < 3; i++) {
      const x = (Math.random() - 0.5) * width * 0.5;
      const y = (Math.random() - 0.5) * height * 0.5;
      ctx.fillRect(x - 2, y - 2, 4, 4);
    }
  }

  /**
   * 绘制水面地砖
   */
  private drawWaterTile(ctx: CanvasRenderingContext2D, variant: number, width: number, height: number) {
    const baseColors = ['#4fc3f7', '#29b6f6', '#03a9f4', '#039be5'];
    const darkColors = ['#0288d1', '#0277bd', '#01579b', '#014a7f'];
    
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, width / 2);
    gradient.addColorStop(0, baseColors[variant]);
    gradient.addColorStop(1, darkColors[variant]);
    
    ctx.fillStyle = gradient;
    ctx.fill();

    // 水波纹
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 1;
    
    for (let i = 0; i < 3; i++) {
      const radius = (i + 1) * 8;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  /**
   * 绘制石头地砖
   */
  private drawStoneTile(ctx: CanvasRenderingContext2D, variant: number, width: number, height: number) {
    const baseColors = ['#90a4ae', '#78909c', '#607d8b', '#546e7a'];
    const darkColors = ['#546e7a', '#455a64', '#37474f', '#263238'];
    
    const gradient = ctx.createLinearGradient(0, -height / 2, 0, height / 2);
    gradient.addColorStop(0, baseColors[variant]);
    gradient.addColorStop(1, darkColors[variant]);
    
    ctx.fillStyle = gradient;
    ctx.fill();

    // 石头裂纹
    ctx.strokeStyle = darkColors[variant];
    ctx.lineWidth = 1;
    
    ctx.beginPath();
    ctx.moveTo(-width / 4, 0);
    ctx.lineTo(width / 4, height / 4);
    ctx.stroke();
  }

  /**
   * 绘制泥土地砖
   */
  private drawDirtTile(ctx: CanvasRenderingContext2D, variant: number, width: number, height: number) {
    const baseColors = ['#a1887f', '#8d6e63', '#795548', '#6d4c41'];
    const darkColors = ['#6d4c41', '#5d4037', '#4e342e', '#3e2723'];
    
    const gradient = ctx.createLinearGradient(0, -height / 2, 0, height / 2);
    gradient.addColorStop(0, baseColors[variant]);
    gradient.addColorStop(1, darkColors[variant]);
    
    ctx.fillStyle = gradient;
    ctx.fill();

    // 泥土颗粒
    ctx.fillStyle = darkColors[variant];
    for (let i = 0; i < 8; i++) {
      const x = (Math.random() - 0.5) * width * 0.6;
      const y = (Math.random() - 0.5) * height * 0.6;
      ctx.fillRect(x - 1, y - 1, 2, 2);
    }
  }

  /**
   * 生成装饰物资源
   */
  private generateDecoAssets() {
    const decoTypes: DecoType[] = ['tree', 'house', 'lamp', 'fence', 'flower', 'rock'];
    
    decoTypes.forEach(type => {
      const asset = this.createDecoAsset(type);
      this.decoAssets.set(type, asset);
    });
  }

  /**
   * 创建装饰物资源
   */
  private createDecoAsset(type: DecoType): DecoAsset {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    
    let width = this.tileSize;
    let height = this.tileSize;
    let offsetY = 0;

    switch (type) {
      case 'tree':
        width = this.tileSize * 1.5;
        height = this.tileSize * 2;
        offsetY = this.tileSize;
        break;
      case 'house':
        width = this.tileSize * 2;
        height = this.tileSize * 2.5;
        offsetY = this.tileSize * 1.5;
        break;
      case 'lamp':
        width = this.tileSize * 0.5;
        height = this.tileSize * 1.5;
        offsetY = this.tileSize;
        break;
      case 'fence':
        width = this.tileSize;
        height = this.tileSize * 0.8;
        offsetY = this.tileSize * 0.4;
        break;
      case 'flower':
        width = this.tileSize * 0.4;
        height = this.tileSize * 0.6;
        offsetY = this.tileSize * 0.3;
        break;
      case 'rock':
        width = this.tileSize * 0.6;
        height = this.tileSize * 0.5;
        offsetY = this.tileSize * 0.25;
        break;
    }

    canvas.width = width;
    canvas.height = height;

    ctx.save();
    ctx.translate(width / 2, height);
    this.drawDecoration(ctx, type, width, height);
    ctx.restore();

    return { type, canvas, width, height, offsetY };
  }

  /**
   * 绘制装饰物
   */
  private drawDecoration(ctx: CanvasRenderingContext2D, type: DecoType, width: number, height: number) {
    switch (type) {
      case 'tree':
        this.drawTree(ctx, width, height);
        break;
      case 'house':
        this.drawHouse(ctx, width, height);
        break;
      case 'lamp':
        this.drawLamp(ctx, width, height);
        break;
      case 'fence':
        this.drawFence(ctx, width, height);
        break;
      case 'flower':
        this.drawFlower(ctx, width, height);
        break;
      case 'rock':
        this.drawRock(ctx, width, height);
        break;
    }
  }

  /**
   * 绘制树木
   */
  private drawTree(ctx: CanvasRenderingContext2D, width: number, height: number) {
    // 树干
    ctx.fillStyle = '#8d6e63';
    ctx.fillRect(-width * 0.1, -height * 0.3, width * 0.2, height * 0.3);

    // 树冠（3层）
    const crownColors = ['#66bb6a', '#4caf50', '#43a047'];
    
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = crownColors[i];
      ctx.beginPath();
      ctx.ellipse(0, -height * 0.4 - i * height * 0.15, 
                  width * 0.4 - i * width * 0.05, 
                  height * 0.25 - i * height * 0.05, 
                  0, 0, Math.PI * 2);
      ctx.fill();
      
      // 轮廓
      ctx.strokeStyle = '#2e7d32';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // 树叶细节
    ctx.fillStyle = '#81c784';
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2;
      const x = Math.cos(angle) * width * 0.25;
      const y = -height * 0.5 + Math.sin(angle) * height * 0.15;
      ctx.beginPath();
      ctx.arc(x, y, width * 0.08, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * 绘制房屋
   */
  private drawHouse(ctx: CanvasRenderingContext2D, width: number, height: number) {
    // 墙体
    ctx.fillStyle = '#ffccbc';
    ctx.fillRect(-width * 0.35, -height * 0.5, width * 0.7, height * 0.5);
    
    // 墙体轮廓
    ctx.strokeStyle = '#bf360c';
    ctx.lineWidth = 2;
    ctx.strokeRect(-width * 0.35, -height * 0.5, width * 0.7, height * 0.5);

    // 屋顶
    ctx.fillStyle = '#d32f2f';
    ctx.beginPath();
    ctx.moveTo(0, -height * 0.8);
    ctx.lineTo(width * 0.45, -height * 0.5);
    ctx.lineTo(-width * 0.45, -height * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 屋顶瓦片纹理
    ctx.strokeStyle = '#b71c1c';
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      const y = -height * 0.5 - (height * 0.3 * i / 5);
      ctx.beginPath();
      ctx.moveTo(-width * 0.4, y);
      ctx.lineTo(width * 0.4, y);
      ctx.stroke();
    }

    // 门
    ctx.fillStyle = '#6d4c41';
    ctx.fillRect(-width * 0.15, -height * 0.35, width * 0.3, height * 0.35);
    ctx.strokeRect(-width * 0.15, -height * 0.35, width * 0.3, height * 0.35);

    // 门把手
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath();
    ctx.arc(width * 0.08, -height * 0.2, width * 0.03, 0, Math.PI * 2);
    ctx.fill();

    // 窗户
    ctx.fillStyle = '#81d4fa';
    ctx.fillRect(-width * 0.28, -height * 0.65, width * 0.15, height * 0.12);
    ctx.strokeRect(-width * 0.28, -height * 0.65, width * 0.15, height * 0.12);
    
    ctx.fillRect(width * 0.13, -height * 0.65, width * 0.15, height * 0.12);
    ctx.strokeRect(width * 0.13, -height * 0.65, width * 0.15, height * 0.12);

    // 窗框
    ctx.strokeStyle = '#6d4c41';
    ctx.beginPath();
    ctx.moveTo(-width * 0.205, -height * 0.65);
    ctx.lineTo(-width * 0.205, -height * 0.53);
    ctx.moveTo(-width * 0.28, -height * 0.59);
    ctx.lineTo(-width * 0.13, -height * 0.59);
    ctx.stroke();
  }

  /**
   * 绘制路灯
   */
  private drawLamp(ctx: CanvasRenderingContext2D, width: number, height: number) {
    // 灯柱
    ctx.fillStyle = '#424242';
    ctx.fillRect(-width * 0.1, -height * 0.8, width * 0.2, height * 0.8);
    
    ctx.strokeStyle = '#212121';
    ctx.lineWidth = 2;
    ctx.strokeRect(-width * 0.1, -height * 0.8, width * 0.2, height * 0.8);

    // 灯罩
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath();
    ctx.arc(0, -height * 0.85, width * 0.3, 0, Math.PI * 2);
    ctx.fill();
    
    // 灯罩高光
    ctx.fillStyle = '#fff9c4';
    ctx.beginPath();
    ctx.arc(-width * 0.1, -height * 0.9, width * 0.15, 0, Math.PI * 2);
    ctx.fill();

    // 光晕效果
    const gradient = ctx.createRadialGradient(0, -height * 0.85, 0, 0, -height * 0.85, width * 0.5);
    gradient.addColorStop(0, 'rgba(255, 235, 59, 0.5)');
    gradient.addColorStop(1, 'rgba(255, 235, 59, 0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(0, -height * 0.85, width * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  /**
   * 绘制栅栏
   */
  private drawFence(ctx: CanvasRenderingContext2D, width: number, height: number) {
    ctx.fillStyle = '#8d6e63';
    ctx.strokeStyle = '#5d4037';
    ctx.lineWidth = 2;

    // 3根栅栏柱
    for (let i = -1; i <= 1; i++) {
      const x = i * width * 0.3;
      ctx.fillRect(x - width * 0.05, -height * 0.8, width * 0.1, height * 0.8);
      ctx.strokeRect(x - width * 0.05, -height * 0.8, width * 0.1, height * 0.8);
      
      // 尖顶
      ctx.beginPath();
      ctx.moveTo(x, -height * 0.9);
      ctx.lineTo(x - width * 0.05, -height * 0.8);
      ctx.lineTo(x + width * 0.05, -height * 0.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // 横杆
    ctx.fillRect(-width * 0.45, -height * 0.6, width * 0.9, height * 0.08);
    ctx.strokeRect(-width * 0.45, -height * 0.6, width * 0.9, height * 0.08);
    
    ctx.fillRect(-width * 0.45, -height * 0.4, width * 0.9, height * 0.08);
    ctx.strokeRect(-width * 0.45, -height * 0.4, width * 0.9, height * 0.08);
  }

  /**
   * 绘制花朵
   */
  private drawFlower(ctx: CanvasRenderingContext2D, width: number, height: number) {
    // 花茎
    ctx.strokeStyle = '#66bb6a';
    ctx.lineWidth = width * 0.1;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -height * 0.6);
    ctx.stroke();

    // 花瓣
    const petalColors = ['#f48fb1', '#f06292', '#ec407a'];
    const petalColor = petalColors[Math.floor(Math.random() * petalColors.length)];
    
    ctx.fillStyle = petalColor;
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2;
      const x = Math.cos(angle) * width * 0.3;
      const y = -height * 0.7 + Math.sin(angle) * width * 0.3;
      
      ctx.beginPath();
      ctx.ellipse(x, y, width * 0.2, width * 0.3, angle, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.strokeStyle = '#c2185b';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // 花心
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath();
    ctx.arc(0, -height * 0.7, width * 0.15, 0, Math.PI * 2);
    ctx.fill();
  }

  /**
   * 绘制石头
   */
  private drawRock(ctx: CanvasRenderingContext2D, width: number, height: number) {
    ctx.fillStyle = '#78909c';
    ctx.strokeStyle = '#455a64';
    ctx.lineWidth = 2;

    // 不规则石头形状
    ctx.beginPath();
    ctx.moveTo(0, -height * 0.8);
    ctx.lineTo(width * 0.4, -height * 0.5);
    ctx.lineTo(width * 0.3, -height * 0.2);
    ctx.lineTo(0, 0);
    ctx.lineTo(-width * 0.3, -height * 0.2);
    ctx.lineTo(-width * 0.4, -height * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 石头纹理
    ctx.strokeStyle = '#546e7a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-width * 0.2, -height * 0.6);
    ctx.lineTo(width * 0.2, -height * 0.4);
    ctx.stroke();

    // 高光
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.beginPath();
    ctx.arc(-width * 0.1, -height * 0.6, width * 0.1, 0, Math.PI * 2);
    ctx.fill();
  }

  /**
   * 获取地砖资源
   */
  getTileAsset(type: TileType): TileAsset | undefined {
    return this.tileAssets.get(type);
  }

  /**
   * 获取装饰物资源
   */
  getDecoAsset(type: DecoType): DecoAsset | undefined {
    return this.decoAssets.get(type);
  }

  /**
   * 获取所有地砖类型
   */
  getAllTileTypes(): TileType[] {
    return Array.from(this.tileAssets.keys());
  }

  /**
   * 获取所有装饰物类型
   */
  getAllDecoTypes(): DecoType[] {
    return Array.from(this.decoAssets.keys());
  }
}
