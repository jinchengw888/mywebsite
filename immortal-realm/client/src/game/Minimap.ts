/**
 * 小地图系统
 */

import { MapData } from './IsometricMap';

export interface MinimapConfig {
  x: number;
  y: number;
  width: number;
  height: number;
  borderColor: string;
  backgroundColor: string;
}

export class Minimap {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private config: MinimapConfig;
  private mapData: MapData | null = null;
  private playerX: number = 0;
  private playerY: number = 0;
  private scale: number = 1;

  constructor(canvas: HTMLCanvasElement, config: Partial<MinimapConfig> = {}) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('无法获取 Canvas 上下文');
    this.ctx = ctx;

    this.config = {
      x: config.x || 20,
      y: config.y || 20,
      width: config.width || 200,
      height: config.height || 150,
      borderColor: config.borderColor || '#FFD700',
      backgroundColor: config.backgroundColor || 'rgba(0, 0, 0, 0.7)',
    };
  }

  /**
   * 设置地图数据
   */
  setMapData(mapData: MapData): void {
    this.mapData = mapData;
    this.calculateScale();
  }

  /**
   * 计算缩放比例
   */
  private calculateScale(): void {
    if (!this.mapData) return;

    const scaleX = this.config.width / this.mapData.width;
    const scaleY = this.config.height / this.mapData.height;
    this.scale = Math.min(scaleX, scaleY) * 0.9;
  }

  /**
   * 更新玩家位置
   */
  updatePlayerPosition(gridX: number, gridY: number): void {
    this.playerX = gridX;
    this.playerY = gridY;
  }

  /**
   * 绘制小地图
   */
  draw(): void {
    if (!this.mapData) return;

    const ctx = this.ctx;
    const { x, y, width, height, borderColor, backgroundColor } = this.config;

    // 绘制背景
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(x, y, width, height);

    // 绘制边框
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, width, height);

    // 绘制标题
    ctx.fillStyle = borderColor;
    ctx.font = 'bold 12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('小地图', x + width / 2, y - 5);

    // 计算地图偏移（居中）
    const mapWidth = this.mapData.width * this.scale;
    const mapHeight = this.mapData.height * this.scale;
    const offsetX = x + (width - mapWidth) / 2;
    const offsetY = y + (height - mapHeight) / 2;

    // 绘制地图瓦片
    ctx.save();
    ctx.translate(offsetX, offsetY);

    for (let row = 0; row < this.mapData.height; row++) {
      for (let col = 0; col < this.mapData.width; col++) {
        const tileType = this.mapData.tiles[row][col];
        const tileX = col * this.scale;
        const tileY = row * this.scale;

        // 根据瓦片类型设置颜色
        ctx.fillStyle = this.getTileColor(tileType);
        ctx.fillRect(tileX, tileY, this.scale, this.scale);
      }
    }

    // 绘制玩家位置
    const playerScreenX = this.playerX * this.scale;
    const playerScreenY = this.playerY * this.scale;

    // 玩家光圈
    const gradient = ctx.createRadialGradient(
      playerScreenX,
      playerScreenY,
      0,
      playerScreenX,
      playerScreenY,
      this.scale * 2
    );
    gradient.addColorStop(0, 'rgba(255, 215, 0, 0.8)');
    gradient.addColorStop(1, 'rgba(255, 215, 0, 0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(playerScreenX, playerScreenY, this.scale * 2, 0, Math.PI * 2);
    ctx.fill();

    // 玩家标记
    ctx.fillStyle = '#FFD700';
    ctx.beginPath();
    ctx.arc(playerScreenX, playerScreenY, this.scale * 0.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#FFF';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.restore();

    // 绘制坐标信息
    ctx.fillStyle = '#FFF';
    ctx.font = '10px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(
      `位置: (${Math.floor(this.playerX)}, ${Math.floor(this.playerY)})`,
      x + 5,
      y + height - 5
    );
  }

  /**
   * 获取瓦片颜色
   */
  private getTileColor(tileType: number): string {
    const colors: Record<number, string> = {
      0: '#7CFC00', // 草地
      1: '#A9A9A9', // 石头
      2: '#4169E1', // 水
      3: '#CD853F', // 建筑
      4: '#228B22', // 树
      5: '#D2B48C', // 道路
      6: '#8B7355', // 桥
      7: '#9370DB', // 传送门
    };
    return colors[tileType] || '#808080';
  }

  /**
   * 检查点击是否在小地图上
   */
  isPointInside(screenX: number, screenY: number): boolean {
    const { x, y, width, height } = this.config;
    return (
      screenX >= x &&
      screenX <= x + width &&
      screenY >= y &&
      screenY <= y + height
    );
  }

  /**
   * 小地图坐标转地图网格坐标
   */
  screenToGrid(screenX: number, screenY: number): { x: number; y: number } | null {
    if (!this.mapData || !this.isPointInside(screenX, screenY)) {
      return null;
    }

    const { x, y, width, height } = this.config;
    const mapWidth = this.mapData.width * this.scale;
    const mapHeight = this.mapData.height * this.scale;
    const offsetX = x + (width - mapWidth) / 2;
    const offsetY = y + (height - mapHeight) / 2;

    const gridX = Math.floor((screenX - offsetX) / this.scale);
    const gridY = Math.floor((screenY - offsetY) / this.scale);

    if (
      gridX >= 0 &&
      gridX < this.mapData.width &&
      gridY >= 0 &&
      gridY < this.mapData.height
    ) {
      return { x: gridX, y: gridY };
    }

    return null;
  }

  /**
   * 设置位置
   */
  setPosition(x: number, y: number): void {
    this.config.x = x;
    this.config.y = y;
  }

  /**
   * 设置尺寸
   */
  setSize(width: number, height: number): void {
    this.config.width = width;
    this.config.height = height;
    this.calculateScale();
  }
}
