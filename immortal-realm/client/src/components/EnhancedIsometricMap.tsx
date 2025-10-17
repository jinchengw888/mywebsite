import { useEffect, useRef, useState } from 'react';
import { 
  CharacterSpriteGenerator, 
  CHARACTER_PRESETS,
  Direction 
} from '../utils/CharacterSpriteGenerator';
import { AnimationController } from '../utils/AnimationController';
import { AssetManager, TileType, DecoType } from '../utils/AssetManager';
import './EnhancedIsometricMap.css';

interface TilePosition {
  x: number;
  y: number;
}

interface MapTile {
  type: TileType;
  variant: number;
  deco?: {
    type: DecoType;
    offsetX?: number;
    offsetY?: number;
  };
}

interface EnhancedIsometricMapProps {
  sect?: string;
  mapWidth?: number;
  mapHeight?: number;
}

/**
 * 增强的等距地图 - 真实的2D素材
 */
export default function EnhancedIsometricMap({
  sect = 'tianxuan',
  mapWidth = 15,
  mapHeight = 15
}: EnhancedIsometricMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controllerRef = useRef<AnimationController | null>(null);
  const assetManagerRef = useRef<AssetManager | null>(null);
  const animationFrameRef = useRef<number>();
  const lastTimeRef = useRef<number>(0);

  // 地图数据
  const mapDataRef = useRef<MapTile[][]>([]);

  // 角色位置（格子坐标）
  const [characterPos, setCharacterPos] = useState<TilePosition>({ x: 7, y: 7 });
  const [isMoving, setIsMoving] = useState(false);

  // 等距地图参数
  const TILE_WIDTH = 64;
  const TILE_HEIGHT = 32;
  const CHARACTER_SCALE = 1.2;

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 设置画布大小
    canvas.width = 1000;
    canvas.height = 700;

    // 初始化资源管理器
    const assetManager = new AssetManager(TILE_WIDTH);
    assetManagerRef.current = assetManager;

    // 生成地图数据
    generateMapData();

    // 生成角色精灵图
    const config = CHARACTER_PRESETS[sect] || CHARACTER_PRESETS.tianxuan;
    const generator = new CharacterSpriteGenerator(64);
    const spriteSheet = generator.generateSpriteSheet(config);

    // 创建动画控制器
    const controller = new AnimationController(spriteSheet, 64);
    controller.play('idle', 'down');
    controllerRef.current = controller;

    // 动画循环
    const animate = (currentTime: number) => {
      if (!lastTimeRef.current) {
        lastTimeRef.current = currentTime;
      }

      const deltaTime = currentTime - lastTimeRef.current;
      lastTimeRef.current = currentTime;

      // 更新动画
      controller.update(deltaTime);

      // 清空画布
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 绘制地图
      drawEnhancedMap(ctx);

      // 绘制角色
      drawCharacter(ctx, controller);

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [sect, mapWidth, mapHeight]);

  /**
   * 生成地图数据
   */
  const generateMapData = () => {
    const map: MapTile[][] = [];

    for (let y = 0; y < mapHeight; y++) {
      map[y] = [];
      for (let x = 0; x < mapWidth; x++) {
        // 基础地形
        let type: TileType = 'grass';
        let variant = Math.floor(Math.random() * 4);

        // 创建道路
        if (x === 7 || y === 7) {
          type = 'road';
        }

        // 添加水域
        if ((x < 2 || x > mapWidth - 3) && (y < 2 || y > mapHeight - 3)) {
          type = 'water';
        }

        // 添加石头区域
        if (x > 10 && y < 3) {
          type = 'stone';
        }

        const tile: MapTile = { type, variant };

        // 添加装饰物
        if (type === 'grass' && Math.random() < 0.2) {
          const decoTypes: DecoType[] = ['tree', 'flower', 'rock'];
          const decoType = decoTypes[Math.floor(Math.random() * decoTypes.length)];
          tile.deco = {
            type: decoType,
            offsetX: (Math.random() - 0.5) * 10,
            offsetY: (Math.random() - 0.5) * 5
          };
        }

        // 在特定位置添加建筑
        if (x === 3 && y === 3) {
          tile.deco = { type: 'house' };
        }

        // 在道路旁添加路灯
        if ((x === 7 && y % 3 === 0) || (y === 7 && x % 3 === 0)) {
          if (!tile.deco && Math.random() < 0.5) {
            tile.deco = { type: 'lamp' };
          }
        }

        // 添加栅栏
        if ((x === 5 && y >= 1 && y <= 5) || (y === 5 && x >= 1 && x <= 5)) {
          if (!tile.deco && type === 'grass') {
            tile.deco = { type: 'fence' };
          }
        }

        map[y][x] = tile;
      }
    }

    mapDataRef.current = map;
  };

  /**
   * 绘制增强地图
   */
  const drawEnhancedMap = (ctx: CanvasRenderingContext2D) => {
    const offsetX = ctx.canvas.width / 2;
    const offsetY = 100;

    const assetManager = assetManagerRef.current;
    if (!assetManager) return;

    // 按照从后到前的顺序绘制
    for (let y = 0; y < mapHeight; y++) {
      for (let x = 0; x < mapWidth; x++) {
        const tile = mapDataRef.current[y][x];
        const screenPos = tileToScreen(x, y, offsetX, offsetY);
        
        // 绘制地砖
        drawTileWithAsset(ctx, screenPos.x, screenPos.y, tile, assetManager);
        
        // 绘制装饰物（如果有）
        if (tile.deco) {
          drawDecoration(ctx, screenPos.x, screenPos.y, tile.deco, assetManager);
        }
      }
    }
  };

  /**
   * 使用资源绘制地砖
   */
  const drawTileWithAsset = (
    ctx: CanvasRenderingContext2D, 
    x: number, 
    y: number, 
    tile: MapTile,
    assetManager: AssetManager
  ) => {
    const asset = assetManager.getTileAsset(tile.type);
    if (!asset) return;

    const sourceX = tile.variant * TILE_WIDTH;
    const sourceY = 0;

    ctx.drawImage(
      asset.canvas,
      sourceX, sourceY, TILE_WIDTH, TILE_HEIGHT,
      x - TILE_WIDTH / 2, y - TILE_HEIGHT / 2,
      TILE_WIDTH, TILE_HEIGHT
    );
  };

  /**
   * 绘制装饰物
   */
  const drawDecoration = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    deco: { type: DecoType; offsetX?: number; offsetY?: number },
    assetManager: AssetManager
  ) => {
    const asset = assetManager.getDecoAsset(deco.type);
    if (!asset) return;

    const decoX = x + (deco.offsetX || 0);
    const decoY = y + (deco.offsetY || 0);

    ctx.drawImage(
      asset.canvas,
      decoX - asset.width / 2,
      decoY - asset.height + asset.offsetY,
      asset.width,
      asset.height
    );
  };

  /**
   * 绘制角色
   */
  const drawCharacter = (ctx: CanvasRenderingContext2D, controller: AnimationController) => {
    const offsetX = ctx.canvas.width / 2;
    const offsetY = 100;

    const screenPos = tileToScreen(characterPos.x, characterPos.y, offsetX, offsetY);
    
    // 角色位置调整（站在地砖中心）
    const charX = screenPos.x;
    const charY = screenPos.y + TILE_HEIGHT / 2;

    controller.render(ctx, charX, charY, CHARACTER_SCALE);
  };

  /**
   * 格子坐标转屏幕坐标
   */
  const tileToScreen = (tileX: number, tileY: number, offsetX: number, offsetY: number) => {
    const screenX = (tileX - tileY) * (TILE_WIDTH / 2) + offsetX;
    const screenY = (tileX + tileY) * (TILE_HEIGHT / 2) + offsetY;
    return { x: screenX, y: screenY };
  };

  /**
   * 屏幕坐标转格子坐标
   */
  const screenToTile = (screenX: number, screenY: number, offsetX: number, offsetY: number) => {
    const x = screenX - offsetX;
    const y = screenY - offsetY;

    const tileX = Math.floor((x / (TILE_WIDTH / 2) + y / (TILE_HEIGHT / 2)) / 2);
    const tileY = Math.floor((y / (TILE_HEIGHT / 2) - x / (TILE_WIDTH / 2)) / 2);

    return { x: tileX, y: tileY };
  };

  /**
   * 处理点击移动
   */
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current || !controllerRef.current) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const offsetX = canvas.width / 2;
    const offsetY = 100;

    const tile = screenToTile(clickX, clickY, offsetX, offsetY);

    // 检查是否在地图范围内
    if (tile.x >= 0 && tile.x < mapWidth && tile.y >= 0 && tile.y < mapHeight) {
      // 检查是否可以行走（不是水域）
      const targetTile = mapDataRef.current[tile.y][tile.x];
      if (targetTile.type !== 'water') {
        moveCharacterTo(tile);
      }
    }
  };

  /**
   * 移动角色到目标位置
   */
  const moveCharacterTo = (target: TilePosition) => {
    if (!controllerRef.current) return;

    setIsMoving(true);

    // 计算移动方向
    const dx = target.x - characterPos.x;
    const dy = target.y - characterPos.y;

    let direction: Direction = 'down';
    if (Math.abs(dx) > Math.abs(dy)) {
      direction = dx > 0 ? 'right' : 'left';
    } else {
      direction = dy > 0 ? 'down' : 'up';
    }

    // 播放行走动画
    controllerRef.current.play('walk', direction);

    // 简单的直线移动
    const moveInterval = setInterval(() => {
      setCharacterPos(prev => {
        let newX = prev.x;
        let newY = prev.y;

        if (prev.x !== target.x) {
          newX = prev.x + Math.sign(target.x - prev.x);
        } else if (prev.y !== target.y) {
          newY = prev.y + Math.sign(target.y - prev.y);
        }

        // 到达目标
        if (newX === target.x && newY === target.y) {
          clearInterval(moveInterval);
          setIsMoving(false);
          controllerRef.current?.play('idle', direction);
          return { x: newX, y: newY };
        }

        return { x: newX, y: newY };
      });
    }, 200);
  };

  /**
   * 键盘控制
   */
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!controllerRef.current || isMoving) return;

      let newPos = { ...characterPos };
      let direction: Direction = 'down';
      let moved = false;

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (characterPos.y > 0) {
            newPos.y = characterPos.y - 1;
            direction = 'up';
            moved = true;
          }
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (characterPos.y < mapHeight - 1) {
            newPos.y = characterPos.y + 1;
            direction = 'down';
            moved = true;
          }
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (characterPos.x > 0) {
            newPos.x = characterPos.x - 1;
            direction = 'left';
            moved = true;
          }
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (characterPos.x < mapWidth - 1) {
            newPos.x = characterPos.x + 1;
            direction = 'right';
            moved = true;
          }
          break;
        case ' ':
          // 空格键攻击
          controllerRef.current.play('attack', controllerRef.current.getState().direction);
          return;
        default:
          return;
      }

      if (moved) {
        // 检查目标位置是否可行走
        const targetTile = mapDataRef.current[newPos.y][newPos.x];
        if (targetTile.type !== 'water') {
          controllerRef.current.play('walk', direction);
          setCharacterPos(newPos);
          
          setTimeout(() => {
            controllerRef.current?.play('idle', direction);
          }, 200);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [characterPos, isMoving, mapWidth, mapHeight]);

  return (
    <div className="enhanced-isometric-map-container">
      <div className="map-header">
        <h2>🗺️ 仙灵世界 - 2D 幻想地图</h2>
        <p>真实的地砖贴图 + 动画角色</p>
      </div>
      
      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        className="enhanced-isometric-canvas"
      />
      
      <div className="map-controls">
        <div className="control-hint">
          <p>🎮 <strong>控制说明：</strong></p>
          <p>• 方向键 / WASD - 移动角色</p>
          <p>• 空格键 - 攻击</p>
          <p>• 鼠标点击 - 移动到目标位置</p>
          <p>• 💧 水域无法通行</p>
        </div>
        <div className="character-info">
          <p>📍 位置: ({characterPos.x}, {characterPos.y})</p>
          <p>🎭 门派: {getSectName(sect)}</p>
          <p>✨ 状态: {isMoving ? '移动中' : '待机'}</p>
          <p>🗺️ 地形: {getTileName(mapDataRef.current[characterPos.y]?.[characterPos.x]?.type)}</p>
        </div>
      </div>

      <div className="map-legend">
        <h3>🎨 地图图例</h3>
        <div className="legend-items">
          <div className="legend-item">
            <div className="legend-color" style={{ background: '#7cb342' }}></div>
            <span>草地</span>
          </div>
          <div className="legend-item">
            <div className="legend-color" style={{ background: '#bcaaa4' }}></div>
            <span>道路</span>
          </div>
          <div className="legend-item">
            <div className="legend-color" style={{ background: '#4fc3f7' }}></div>
            <span>水域</span>
          </div>
          <div className="legend-item">
            <div className="legend-color" style={{ background: '#90a4ae' }}></div>
            <span>石地</span>
          </div>
        </div>
        <div className="legend-decos">
          <span>🌳 树木</span>
          <span>🏠 房屋</span>
          <span>💡 路灯</span>
          <span>🚧 栅栏</span>
          <span>🌸 花朵</span>
          <span>🪨 石头</span>
        </div>
      </div>
    </div>
  );
}

function getSectName(sectId: string): string {
  const sects: Record<string, string> = {
    tianxuan: '天玄宗',
    jianxin: '剑心派',
    lingyin: '灵音阁',
    youming: '幽冥殿',
  };
  return sects[sectId] || sectId;
}

function getTileName(type: TileType | undefined): string {
  const tiles: Record<TileType, string> = {
    grass: '草地',
    road: '道路',
    water: '水域',
    stone: '石地',
    dirt: '泥土',
  };
  return type ? tiles[type] : '未知';
}
