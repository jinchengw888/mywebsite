/**
 * 瓦片地图系统
 */

export enum TileType {
  GRASS = 0,      // 草地
  STONE = 1,      // 石头路
  WATER = 2,      // 水
  WALL = 3,       // 墙
  WOOD = 4,       // 木地板
  SAND = 5,       // 沙地
  MOUNTAIN = 6,   // 山
  TREE = 7,       // 树
  BUILDING = 8,   // 建筑
  PORTAL = 9      // 传送门
}

export interface Tile {
  type: TileType;
  walkable: boolean;
  color: string;
}

export interface MapLayer {
  name: string;
  data: number[][];
  visible: boolean;
}

export interface TileMapData {
  width: number;
  height: number;
  tileSize: number;
  layers: MapLayer[];
  portals?: Portal[];
  npcs?: NPC[];
}

export interface Portal {
  x: number;
  y: number;
  label: string;
  targetMap: string;
  targetX?: number;
  targetY?: number;
}

export interface NPC {
  id: string;
  name: string;
  x: number;
  y: number;
  dialogue: string[];
  questId?: string;
}

export class TileMap {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private mapData: TileMapData;
  private tiles: Map<TileType, Tile>;

  constructor(canvas: HTMLCanvasElement, mapData: TileMapData) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('无法获取 Canvas 上下文');
    this.ctx = ctx;
    this.mapData = mapData;
    this.tiles = this.initTiles();
  }

  /**
   * 初始化瓦片定义
   */
  private initTiles(): Map<TileType, Tile> {
    const tiles = new Map<TileType, Tile>();
    
    tiles.set(TileType.GRASS, {
      type: TileType.GRASS,
      walkable: true,
      color: '#7CFC00'
    });
    
    tiles.set(TileType.STONE, {
      type: TileType.STONE,
      walkable: true,
      color: '#808080'
    });
    
    tiles.set(TileType.WATER, {
      type: TileType.WATER,
      walkable: false,
      color: '#1E90FF'
    });
    
    tiles.set(TileType.WALL, {
      type: TileType.WALL,
      walkable: false,
      color: '#8B4513'
    });
    
    tiles.set(TileType.WOOD, {
      type: TileType.WOOD,
      walkable: true,
      color: '#DEB887'
    });
    
    tiles.set(TileType.SAND, {
      type: TileType.SAND,
      walkable: true,
      color: '#F4A460'
    });
    
    tiles.set(TileType.MOUNTAIN, {
      type: TileType.MOUNTAIN,
      walkable: false,
      color: '#696969'
    });
    
    tiles.set(TileType.TREE, {
      type: TileType.TREE,
      walkable: false,
      color: '#228B22'
    });
    
    tiles.set(TileType.BUILDING, {
      type: TileType.BUILDING,
      walkable: false,
      color: '#CD853F'
    });
    
    tiles.set(TileType.PORTAL, {
      type: TileType.PORTAL,
      walkable: true,
      color: '#9370DB'
    });

    return tiles;
  }

  /**
   * 绘制地图
   */
  draw(): void {
    const { width, height, tileSize, layers } = this.mapData;

    // 绘制每一层
    for (const layer of layers) {
      if (!layer.visible) continue;

      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const tileType = layer.data[y][x] as TileType;
          const tile = this.tiles.get(tileType);
          
          if (tile) {
            this.drawTile(x, y, tile);
          }
        }
      }
    }

    // 绘制传送门
    if (this.mapData.portals) {
      this.drawPortals();
    }

    // 绘制NPC
    if (this.mapData.npcs) {
      this.drawNPCs();
    }
  }

  /**
   * 绘制单个瓦片
   */
  private drawTile(x: number, y: number, tile: Tile): void {
    const { tileSize } = this.mapData;
    const pixelX = x * tileSize;
    const pixelY = y * tileSize;

    // 填充基础颜色
    this.ctx.fillStyle = tile.color;
    this.ctx.fillRect(pixelX, pixelY, tileSize, tileSize);

    // 添加纹理效果
    this.addTileTexture(pixelX, pixelY, tileSize, tile.type);

    // 绘制边框
    this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(pixelX, pixelY, tileSize, tileSize);
  }

  /**
   * 添加瓦片纹理效果
   */
  private addTileTexture(x: number, y: number, size: number, type: TileType): void {
    const ctx = this.ctx;

    switch (type) {
      case TileType.GRASS:
        // 草地纹理
        ctx.fillStyle = 'rgba(0, 100, 0, 0.2)';
        for (let i = 0; i < 3; i++) {
          const px = x + Math.random() * size;
          const py = y + Math.random() * size;
          ctx.fillRect(px, py, 2, 2);
        }
        break;

      case TileType.WATER:
        // 水波纹
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(x + size / 2, y + size / 2, size / 3, 0, Math.PI * 2);
        ctx.stroke();
        break;

      case TileType.STONE:
        // 石头纹理
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.fillRect(x + 2, y + 2, size - 4, size - 4);
        break;

      case TileType.TREE:
        // 树冠
        ctx.fillStyle = '#006400';
        ctx.beginPath();
        ctx.arc(x + size / 2, y + size / 3, size / 3, 0, Math.PI * 2);
        ctx.fill();
        // 树干
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(x + size / 2 - 3, y + size / 2, 6, size / 2);
        break;

      case TileType.MOUNTAIN:
        // 山峰
        ctx.fillStyle = '#A9A9A9';
        ctx.beginPath();
        ctx.moveTo(x + size / 2, y + 5);
        ctx.lineTo(x + size - 5, y + size - 5);
        ctx.lineTo(x + 5, y + size - 5);
        ctx.closePath();
        ctx.fill();
        break;

      case TileType.BUILDING:
        // 建筑物
        ctx.fillStyle = '#D2691E';
        ctx.fillRect(x + 5, y + 5, size - 10, size - 10);
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(x + size / 2 - 3, y + size - 10, 6, 10);
        break;
    }
  }

  /**
   * 绘制传送门
   */
  private drawPortals(): void {
    if (!this.mapData.portals) return;

    const { tileSize } = this.mapData;

    for (const portal of this.mapData.portals) {
      const pixelX = portal.x * tileSize + tileSize / 2;
      const pixelY = portal.y * tileSize + tileSize / 2;

      // 传送门光圈
      const gradient = this.ctx.createRadialGradient(
        pixelX, pixelY, 0,
        pixelX, pixelY, tileSize / 2
      );
      gradient.addColorStop(0, 'rgba(147, 112, 219, 0.8)');
      gradient.addColorStop(1, 'rgba(147, 112, 219, 0)');

      this.ctx.fillStyle = gradient;
      this.ctx.beginPath();
      this.ctx.arc(pixelX, pixelY, tileSize / 2, 0, Math.PI * 2);
      this.ctx.fill();

      // 传送门边框
      this.ctx.strokeStyle = '#9370DB';
      this.ctx.lineWidth = 3;
      this.ctx.beginPath();
      this.ctx.arc(pixelX, pixelY, tileSize / 2 - 2, 0, Math.PI * 2);
      this.ctx.stroke();

      // 标签
      this.ctx.fillStyle = '#FFFFFF';
      this.ctx.font = 'bold 12px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(portal.label, pixelX, pixelY - tileSize / 2 - 5);
    }
  }

  /**
   * 绘制NPC
   */
  private drawNPCs(): void {
    if (!this.mapData.npcs) return;

    const { tileSize } = this.mapData;

    for (const npc of this.mapData.npcs) {
      const pixelX = npc.x * tileSize + tileSize / 2;
      const pixelY = npc.y * tileSize + tileSize / 2;

      // NPC身体
      this.ctx.fillStyle = '#FF6347';
      this.ctx.beginPath();
      this.ctx.arc(pixelX, pixelY, tileSize / 3, 0, Math.PI * 2);
      this.ctx.fill();

      // NPC边框
      this.ctx.strokeStyle = '#FFD700';
      this.ctx.lineWidth = 2;
      this.ctx.stroke();

      // NPC名字
      this.ctx.fillStyle = '#FFD700';
      this.ctx.font = 'bold 11px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(npc.name, pixelX, pixelY - tileSize / 2);

      // 任务标记
      if (npc.questId) {
        this.ctx.fillStyle = '#FFFF00';
        this.ctx.font = 'bold 16px Arial';
        this.ctx.fillText('!', pixelX, pixelY - tileSize / 2 - 15);
      }
    }
  }

  /**
   * 检查瓦片是否可行走
   */
  isWalkable(x: number, y: number): boolean {
    const { width, height, layers } = this.mapData;

    if (x < 0 || x >= width || y < 0 || y >= height) {
      return false;
    }

    // 检查所有层
    for (const layer of layers) {
      if (!layer.visible) continue;
      
      const tileType = layer.data[y][x] as TileType;
      const tile = this.tiles.get(tileType);
      
      if (tile && !tile.walkable) {
        return false;
      }
    }

    return true;
  }

  /**
   * 像素坐标转瓦片坐标
   */
  pixelToTile(pixelX: number, pixelY: number): { x: number; y: number } {
    const { tileSize } = this.mapData;
    return {
      x: Math.floor(pixelX / tileSize),
      y: Math.floor(pixelY / tileSize)
    };
  }

  /**
   * 瓦片坐标转像素坐标
   */
  tileToPixel(tileX: number, tileY: number): { x: number; y: number } {
    const { tileSize } = this.mapData;
    return {
      x: tileX * tileSize + tileSize / 2,
      y: tileY * tileSize + tileSize / 2
    };
  }

  /**
   * 获取地图数据
   */
  getMapData(): TileMapData {
    return this.mapData;
  }

  /**
   * 检查点击的传送门
   */
  getPortalAt(x: number, y: number): Portal | null {
    if (!this.mapData.portals) return null;

    const tile = this.pixelToTile(x, y);
    
    for (const portal of this.mapData.portals) {
      if (portal.x === tile.x && portal.y === tile.y) {
        return portal;
      }
    }

    return null;
  }

  /**
   * 检查点击的NPC
   */
  getNPCAt(x: number, y: number): NPC | null {
    if (!this.mapData.npcs) return null;

    const tile = this.pixelToTile(x, y);
    
    for (const npc of this.mapData.npcs) {
      if (npc.x === tile.x && npc.y === tile.y) {
        return npc;
      }
    }

    return null;
  }
}
