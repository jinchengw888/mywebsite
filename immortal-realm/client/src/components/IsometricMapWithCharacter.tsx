import { useEffect, useRef, useState } from 'react';
import { 
  CharacterSpriteGenerator, 
  CHARACTER_PRESETS,
  Direction 
} from '../utils/CharacterSpriteGenerator';
import { AnimationController } from '../utils/AnimationController';
import './IsometricMapWithCharacter.css';

interface TilePosition {
  x: number;
  y: number;
}

interface IsometricMapProps {
  sect?: string;
  mapWidth?: number;
  mapHeight?: number;
}

/**
 * 等距地图 + 角色精灵
 * 完整的游戏场景
 */
export default function IsometricMapWithCharacter({
  sect = 'tianxuan',
  mapWidth = 10,
  mapHeight = 10
}: IsometricMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controllerRef = useRef<AnimationController | null>(null);
  const animationFrameRef = useRef<number>();
  const lastTimeRef = useRef<number>(0);

  // 角色位置（格子坐标）
  const [characterPos, setCharacterPos] = useState<TilePosition>({ x: 5, y: 5 });
  const [targetPos, setTargetPos] = useState<TilePosition | null>(null);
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
    canvas.width = 800;
    canvas.height = 600;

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
      drawIsometricMap(ctx);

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
   * 绘制等距地图
   */
  const drawIsometricMap = (ctx: CanvasRenderingContext2D) => {
    const offsetX = ctx.canvas.width / 2;
    const offsetY = 100;

    for (let y = 0; y < mapHeight; y++) {
      for (let x = 0; x < mapWidth; x++) {
        const screenPos = tileToScreen(x, y, offsetX, offsetY);
        
        // 绘制地砖
        drawTile(ctx, screenPos.x, screenPos.y, x, y);
      }
    }
  };

  /**
   * 绘制单个地砖
   */
  const drawTile = (ctx: CanvasRenderingContext2D, x: number, y: number, tileX: number, tileY: number) => {
    // 地砖颜色（棋盘格）
    const isLight = (tileX + tileY) % 2 === 0;
    const baseColor = isLight ? '#7cb342' : '#689f38';
    const darkColor = isLight ? '#558b2f' : '#33691e';

    ctx.save();
    ctx.translate(x, y);

    // 绘制菱形地砖
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(TILE_WIDTH / 2, TILE_HEIGHT / 2);
    ctx.lineTo(0, TILE_HEIGHT);
    ctx.lineTo(-TILE_WIDTH / 2, TILE_HEIGHT / 2);
    ctx.closePath();

    // 填充
    ctx.fillStyle = baseColor;
    ctx.fill();

    // 边框
    ctx.strokeStyle = darkColor;
    ctx.lineWidth = 1;
    ctx.stroke();

    // 高光效果
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(TILE_WIDTH / 2, TILE_HEIGHT / 2);
    ctx.lineTo(0, TILE_HEIGHT);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 显示坐标（调试用）
    if (false) {
      ctx.fillStyle = 'white';
      ctx.font = '10px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(`${tileX},${tileY}`, 0, TILE_HEIGHT / 2);
    }

    ctx.restore();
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
      moveCharacterTo(tile);
    }
  };

  /**
   * 移动角色到目标位置
   */
  const moveCharacterTo = (target: TilePosition) => {
    if (!controllerRef.current) return;

    setTargetPos(target);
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

    // 简单的直线移动（实际游戏中应该用寻路算法）
    const moveInterval = setInterval(() => {
      setCharacterPos(prev => {
        const newX = prev.x + Math.sign(target.x - prev.x);
        const newY = prev.y + Math.sign(target.y - prev.y);

        // 到达目标
        if (newX === target.x && newY === target.y) {
          clearInterval(moveInterval);
          setIsMoving(false);
          setTargetPos(null);
          controllerRef.current?.play('idle', direction);
          return { x: newX, y: newY };
        }

        return { x: newX, y: newY };
      });
    }, 200); // 每200ms移动一格
  };

  /**
   * 键盘控制
   */
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!controllerRef.current || isMoving) return;

      let newPos = { ...characterPos };
      let direction: Direction = 'down';

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          newPos.y = Math.max(0, characterPos.y - 1);
          direction = 'up';
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          newPos.y = Math.min(mapHeight - 1, characterPos.y + 1);
          direction = 'down';
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          newPos.x = Math.max(0, characterPos.x - 1);
          direction = 'left';
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          newPos.x = Math.min(mapWidth - 1, characterPos.x + 1);
          direction = 'right';
          break;
        case ' ':
          // 空格键攻击
          controllerRef.current.play('attack', controllerRef.current.getState().direction);
          return;
        default:
          return;
      }

      if (newPos.x !== characterPos.x || newPos.y !== characterPos.y) {
        controllerRef.current.play('walk', direction);
        setCharacterPos(newPos);
        
        // 移动后恢复待机
        setTimeout(() => {
          controllerRef.current?.play('idle', direction);
        }, 200);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [characterPos, isMoving, mapWidth, mapHeight]);

  return (
    <div className="isometric-map-container">
      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        className="isometric-canvas"
      />
      <div className="map-controls">
        <div className="control-hint">
          <p>🎮 <strong>控制说明：</strong></p>
          <p>• 方向键 / WASD - 移动角色</p>
          <p>• 空格键 - 攻击</p>
          <p>• 鼠标点击 - 移动到目标位置</p>
        </div>
        <div className="character-info">
          <p>📍 位置: ({characterPos.x}, {characterPos.y})</p>
          <p>🎭 门派: {getSectName(sect)}</p>
          <p>✨ 状态: {isMoving ? '移动中' : '待机'}</p>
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
