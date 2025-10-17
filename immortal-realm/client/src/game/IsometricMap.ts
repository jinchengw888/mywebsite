/**
 * 等轴视角（Isometric）地图引擎 - 梦幻西游风格
 */

export enum TileType {
  GRASS = 0,
  STONE = 1,
  WATER = 2,
  BUILDING = 3,
  TREE = 4,
  ROAD = 5,
  BRIDGE = 6,
  PORTAL = 7,
}

export interface IsometricTile {
  type: TileType;
  walkable: boolean;
  height: number; // 高度层级
  color: string;
  shadowColor?: string;
}

export interface MapData {
  width: number;
  height: number;
  tiles: number[][];
}

export interface Portal {
  gridX: number;
  gridY: number;
  label: string;
  targetMap: string;
}

export interface NPC {
  id: string;
  name: string;
  gridX: number;
  gridY: number;
  dialogue: string[];
  questId?: string;
  sprite?: string;
}

export class IsometricMap {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private mapData: MapData;
  private tileWidth: number = 64;  // 菱形瓦片宽度
  private tileHeight: number = 32; // 菱形瓦片高度
  private tiles: Map<TileType, IsometricTile>;
  private portals: Portal[] = [];
  private npcs: NPC[] = [];
  private offsetX: number = 0;
  private offsetY: number = 0;

  constructor(canvas: HTMLCanvasElement, mapData: MapData) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('无法获取 Canvas 上下文');
    this.ctx = ctx;
    this.mapData = mapData;
    this.tiles = this.initTiles();
    
    // 居中地图
    this.offsetX = canvas.width / 2;
    this.offsetY = 100;
  }

  /**
   * 初始化瓦片定义
   */
  private initTiles(): Map<TileType, IsometricTile> {
    const tiles = new Map<TileType, IsometricTile>();

    tiles.set(TileType.GRASS, {
      type: TileType.GRASS,
      walkable: true,
      height: 0,
      color: '#7CFC00',
      shadowColor: '#6BB700',
    });

    tiles.set(TileType.STONE, {
      type: TileType.STONE,
      walkable: true,
      height: 0,
      color: '#A9A9A9',
      shadowColor: '#808080',
    });

    tiles.set(TileType.WATER, {
      type: TileType.WATER,
      walkable: false,
      height: -1,
      color: '#4169E1',
      shadowColor: '#1E3A8A',
    });

    tiles.set(TileType.BUILDING, {
      type: TileType.BUILDING,
      walkable: false,
      height: 2,
      color: '#CD853F',
      shadowColor: '#8B4513',
    });

    tiles.set(TileType.TREE, {
      type: TileType.TREE,
      walkable: false,
      height: 1,
      color: '#228B22',
      shadowColor: '#006400',
    });

    tiles.set(TileType.ROAD, {
      type: TileType.ROAD,
      walkable: true,
      height: 0,
      color: '#D2B48C',
      shadowColor: '#A0826D',
    });

    tiles.set(TileType.BRIDGE, {
      type: TileType.BRIDGE,
      walkable: true,
      height: 0,
      color: '#8B7355',
      shadowColor: '#654321',
    });

    tiles.set(TileType.PORTAL, {
      type: TileType.PORTAL,
      walkable: true,
      height: 0,
      color: '#9370DB',
      shadowColor: '#6A5ACD',
    });

    return tiles;
  }

  /**
   * 网格坐标转屏幕坐标（等轴投影）
   */
  gridToScreen(gridX: number, gridY: number): { x: number; y: number } {
    const x = (gridX - gridY) * (this.tileWidth / 2) + this.offsetX;
    const y = (gridX + gridY) * (this.tileHeight / 2) + this.offsetY;
    return { x, y };
  }

  /**
   * 屏幕坐标转网格坐标
   */
  screenToGrid(screenX: number, screenY: number): { x: number; y: number } {
    const relX = screenX - this.offsetX;
    const relY = screenY - this.offsetY;

    const gridX = (relX / (this.tileWidth / 2) + relY / (this.tileHeight / 2)) / 2;
    const gridY = (relY / (this.tileHeight / 2) - relX / (this.tileWidth / 2)) / 2;

    return {
      x: Math.floor(gridX),
      y: Math.floor(gridY),
    };
  }

  /**
   * 绘制菱形瓦片
   */
  private drawIsometricTile(
    gridX: number,
    gridY: number,
    tile: IsometricTile
  ): void {
    const { x, y } = this.gridToScreen(gridX, gridY);
    const ctx = this.ctx;

    // 计算高度偏移
    const heightOffset = tile.height * 10;

    // 绘制瓦片主体
    ctx.save();
    ctx.translate(0, -heightOffset);

    // 菱形路径
    ctx.beginPath();
    ctx.moveTo(x, y); // 上
    ctx.lineTo(x + this.tileWidth / 2, y + this.tileHeight / 2); // 右
    ctx.lineTo(x, y + this.tileHeight); // 下
    ctx.lineTo(x - this.tileWidth / 2, y + this.tileHeight / 2); // 左
    ctx.closePath();

    // 填充颜色
    ctx.fillStyle = tile.color;
    ctx.fill();

    // 阴影边
    if (tile.shadowColor) {
      ctx.strokeStyle = tile.shadowColor;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // 添加纹理效果
    this.addTileTexture(x, y, tile);

    ctx.restore();

    // 绘制高度侧面（如果有高度）
    if (tile.height > 0) {
      this.drawTileSides(x, y, tile);
    }
  }

  /**
   * 绘制瓦片侧面（3D效果）
   */
  private drawTileSides(x: number, y: number, tile: IsometricTile): void {
    const ctx = this.ctx;
    const heightOffset = tile.height * 10;

    // 左侧面
    ctx.fillStyle = tile.shadowColor || '#000';
    ctx.beginPath();
    ctx.moveTo(x - this.tileWidth / 2, y + this.tileHeight / 2);
    ctx.lineTo(x - this.tileWidth / 2, y + this.tileHeight / 2 - heightOffset);
    ctx.lineTo(x, y + this.tileHeight - heightOffset);
    ctx.lineTo(x, y + this.tileHeight);
    ctx.closePath();
    ctx.fill();

    // 右侧面
    ctx.fillStyle = tile.shadowColor || '#000';
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.moveTo(x + this.tileWidth / 2, y + this.tileHeight / 2);
    ctx.lineTo(x + this.tileWidth / 2, y + this.tileHeight / 2 - heightOffset);
    ctx.lineTo(x, y + this.tileHeight - heightOffset);
    ctx.lineTo(x, y + this.tileHeight);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  /**
   * 添加瓦片纹理
   */
  private addTileTexture(x: number, y: number, tile: IsometricTile): void {
    const ctx = this.ctx;

    switch (tile.type) {
      case TileType.GRASS:
        // 草地纹理
        ctx.fillStyle = 'rgba(0, 100, 0, 0.2)';
        for (let i = 0; i < 3; i++) {
          const px = x + (Math.random() - 0.5) * this.tileWidth * 0.5;
          const py = y + (Math.random() - 0.5) * this.tileHeight * 0.5;
          ctx.fillRect(px, py, 2, 2);
        }
        break;

      case TileType.WATER:
        // 水波纹
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(x, y + this.tileHeight / 2, this.tileWidth / 4, 0, Math.PI * 2);
        ctx.stroke();
        break;

      case TileType.STONE:
        // 石头纹理
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.fillRect(
          x - this.tileWidth / 4,
          y + this.tileHeight / 4,
          this.tileWidth / 2,
          this.tileHeight / 2
        );
        break;
    }
  }

  /**
   * 绘制整个地图
   */
  draw(): void {
    const { width, height, tiles } = this.mapData;

    // 按照从后到前、从左到右的顺序绘制（保证正确的遮挡关系）
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const tileType = tiles[y][x] as TileType;
        const tile = this.tiles.get(tileType);

        if (tile) {
          this.drawIsometricTile(x, y, tile);
        }
      }
    }

    // 绘制传送门
    this.drawPortals();

    // 绘制NPC
    this.drawNPCs();
  }

  /**
   * 绘制传送门
   */
  private drawPortals(): void {
    for (const portal of this.portals) {
      const { x, y } = this.gridToScreen(portal.gridX, portal.gridY);
      const ctx = this.ctx;

      // 传送门光圈
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, 30);
      gradient.addColorStop(0, 'rgba(147, 112, 219, 0.8)');
      gradient.addColorStop(1, 'rgba(147, 112, 219, 0)');

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, 30, 0, Math.PI * 2);
      ctx.fill();

      // 旋转效果
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Date.now() / 1000);
      ctx.strokeStyle = '#9370DB';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 1.5);
      ctx.stroke();
      ctx.restore();

      // 标签
      ctx.fillStyle = '#FFD700';
      ctx.font = 'bold 12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(portal.label, x, y - 40);
    }
  }

  /**
   * 绘制NPC
   */
  private drawNPCs(): void {
    for (const npc of this.npcs) {
      const { x, y } = this.gridToScreen(npc.gridX, npc.gridY);
      const ctx = this.ctx;

      // NPC身体（漫画风格）
      ctx.save();
      ctx.translate(x, y - 20);

      // 身体
      ctx.fillStyle = '#FF6B6B';
      ctx.beginPath();
      ctx.ellipse(0, 0, 15, 20, 0, 0, Math.PI * 2);
      ctx.fill();

      // 头部
      ctx.fillStyle = '#FFD93D';
      ctx.beginPath();
      ctx.arc(0, -25, 12, 0, Math.PI * 2);
      ctx.fill();

      // 眼睛
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.arc(-5, -27, 2, 0, Math.PI * 2);
      ctx.arc(5, -27, 2, 0, Math.PI * 2);
      ctx.fill();

      // 嘴巴
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, -23, 5, 0, Math.PI);
      ctx.stroke();

      ctx.restore();

      // NPC名字
      ctx.fillStyle = '#FFD700';
      ctx.font = 'bold 11px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(npc.name, x, y - 50);

      // 任务标记
      if (npc.questId) {
        ctx.fillStyle = '#FFFF00';
        ctx.font = 'bold 16px Arial';
        ctx.fillText('!', x, y - 60);
      }
    }
  }

  /**
   * 检查瓦片是否可行走
   */
  isWalkable(gridX: number, gridY: number): boolean {
    const { width, height, tiles } = this.mapData;

    if (gridX < 0 || gridX >= width || gridY < 0 || gridY >= height) {
      return false;
    }

    const tileType = tiles[gridY][gridX] as TileType;
    const tile = this.tiles.get(tileType);

    return tile ? tile.walkable : false;
  }

  /**
   * 设置传送门
   */
  setPortals(portals: Portal[]): void {
    this.portals = portals;
  }

  /**
   * 设置NPC
   */
  setNPCs(npcs: NPC[]): void {
    this.npcs = npcs;
  }

  /**
   * 获取点击的传送门
   */
  getPortalAt(screenX: number, screenY: number): Portal | null {
    const grid = this.screenToGrid(screenX, screenY);

    for (const portal of this.portals) {
      if (portal.gridX === grid.x && portal.gridY === grid.y) {
        return portal;
      }
    }

    return null;
  }

  /**
   * 获取点击的NPC
   */
  getNPCAt(screenX: number, screenY: number): NPC | null {
    const grid = this.screenToGrid(screenX, screenY);

    for (const npc of this.npcs) {
      if (npc.gridX === grid.x && npc.gridY === grid.y) {
        return npc;
      }
    }

    return null;
  }

  /**
   * 设置地图偏移（用于相机跟随）
   */
  setOffset(x: number, y: number): void {
    this.offsetX = x;
    this.offsetY = y;
  }

  /**
   * 获取地图数据
   */
  getMapData(): MapData {
    return this.mapData;
  }
}
