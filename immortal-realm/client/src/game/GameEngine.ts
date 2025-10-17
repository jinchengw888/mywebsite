/**
 * 游戏引擎 - 整合角色、地图、寻路
 */

import { CharacterSprite, Direction } from './CharacterSprite';
import { TileMap, TileMapData } from './TileMap';
import { findPath } from '../utils/pathfinding';

export interface GameEngineConfig {
  canvas: HTMLCanvasElement;
  initialMap: TileMapData;
  onPortalClick?: (targetMap: string) => void;
  onNPCClick?: (npcId: string, dialogue: string[]) => void;
  onEncounter?: () => void;
}

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private character: CharacterSprite;
  private tileMap: TileMap;
  private isMoving: boolean = false;
  private path: { x: number; y: number }[] = [];
  private pathIndex: number = 0;
  private moveSpeed: number = 2;
  private lastTime: number = 0;
  private animationId: number | null = null;
  
  // 回调函数
  private onPortalClick?: (targetMap: string) => void;
  private onNPCClick?: (npcId: string, dialogue: string[]) => void;
  private onEncounter?: () => void;

  // 遇敌系统
  private stepCount: number = 0;
  private encounterRate: number = 0.05; // 5%遇敌率

  constructor(config: GameEngineConfig) {
    this.canvas = config.canvas;
    const ctx = this.canvas.getContext('2d');
    if (!ctx) throw new Error('无法获取 Canvas 上下文');
    this.ctx = ctx;

    // 初始化地图
    this.tileMap = new TileMap(this.canvas, config.initialMap);

    // 初始化角色（放在地图中央）
    const mapData = this.tileMap.getMapData();
    const centerX = (mapData.width * mapData.tileSize) / 2;
    const centerY = (mapData.height * mapData.tileSize) / 2;
    this.character = new CharacterSprite(this.canvas, centerX, centerY);

    // 设置回调
    this.onPortalClick = config.onPortalClick;
    this.onNPCClick = config.onNPCClick;
    this.onEncounter = config.onEncounter;

    // 绑定点击事件
    this.canvas.addEventListener('click', this.handleClick.bind(this));
  }

  /**
   * 启动游戏循环
   */
  start(): void {
    this.lastTime = performance.now();
    this.gameLoop(this.lastTime);
  }

  /**
   * 停止游戏循环
   */
  stop(): void {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  /**
   * 游戏主循环
   */
  private gameLoop(currentTime: number): void {
    const deltaTime = currentTime - this.lastTime;
    this.lastTime = currentTime;

    // 更新
    this.update(deltaTime);

    // 渲染
    this.render(deltaTime);

    // 继续循环
    this.animationId = requestAnimationFrame(this.gameLoop.bind(this));
  }

  /**
   * 更新游戏状态
   */
  private update(deltaTime: number): void {
    if (this.isMoving && this.path.length > 0) {
      this.moveAlongPath();
    }
  }

  /**
   * 渲染游戏画面
   */
  private render(deltaTime: number): void {
    // 清空画布
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // 绘制地图
    this.tileMap.draw();

    // 绘制路径（调试用）
    if (this.path.length > 0) {
      this.drawPath();
    }

    // 绘制角色
    this.character.draw(deltaTime);
  }

  /**
   * 绘制路径
   */
  private drawPath(): void {
    if (this.path.length < 2) return;

    const mapData = this.tileMap.getMapData();
    const tileSize = mapData.tileSize;

    this.ctx.strokeStyle = 'rgba(255, 255, 0, 0.5)';
    this.ctx.lineWidth = 3;
    this.ctx.setLineDash([5, 5]);
    this.ctx.beginPath();

    for (let i = 0; i < this.path.length; i++) {
      const point = this.path[i];
      const pixelX = point.x * tileSize + tileSize / 2;
      const pixelY = point.y * tileSize + tileSize / 2;

      if (i === 0) {
        this.ctx.moveTo(pixelX, pixelY);
      } else {
        this.ctx.lineTo(pixelX, pixelY);
      }
    }

    this.ctx.stroke();
    this.ctx.setLineDash([]);
  }

  /**
   * 沿路径移动
   */
  private moveAlongPath(): void {
    if (this.pathIndex >= this.path.length) {
      this.isMoving = false;
      this.character.setWalking(false);
      this.path = [];
      this.pathIndex = 0;
      return;
    }

    const targetTile = this.path[this.pathIndex];
    const mapData = this.tileMap.getMapData();
    const tileSize = mapData.tileSize;
    const targetX = targetTile.x * tileSize + tileSize / 2;
    const targetY = targetTile.y * tileSize + tileSize / 2;

    const currentPos = this.character.getPosition();
    const dx = targetX - currentPos.x;
    const dy = targetY - currentPos.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < this.moveSpeed) {
      // 到达当前路径点
      this.character.setPosition(targetX, targetY);
      this.pathIndex++;
      this.stepCount++;

      // 检查遇敌
      this.checkEncounter();
    } else {
      // 继续移动
      const moveX = (dx / distance) * this.moveSpeed;
      const moveY = (dy / distance) * this.moveSpeed;
      this.character.setPosition(currentPos.x + moveX, currentPos.y + moveY);
      this.character.setDirectionFromMovement(dx, dy);
    }
  }

  /**
   * 检查随机遇敌
   */
  private checkEncounter(): void {
    if (Math.random() < this.encounterRate && this.onEncounter) {
      this.isMoving = false;
      this.character.setWalking(false);
      this.path = [];
      this.pathIndex = 0;
      this.onEncounter();
    }
  }

  /**
   * 处理点击事件
   */
  private handleClick(event: MouseEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const clickY = event.clientY - rect.top;

    // 检查是否点击传送门
    const portal = this.tileMap.getPortalAt(clickX, clickY);
    if (portal && this.onPortalClick) {
      this.onPortalClick(portal.targetMap);
      return;
    }

    // 检查是否点击NPC
    const npc = this.tileMap.getNPCAt(clickX, clickY);
    if (npc && this.onNPCClick) {
      this.onNPCClick(npc.id, npc.dialogue);
      return;
    }

    // 移动到目标位置
    this.moveTo(clickX, clickY);
  }

  /**
   * 移动到指定位置
   */
  private moveTo(pixelX: number, pixelY: number): void {
    const targetTile = this.tileMap.pixelToTile(pixelX, pixelY);

    // 检查目标是否可行走
    if (!this.tileMap.isWalkable(targetTile.x, targetTile.y)) {
      console.log('目标位置不可行走');
      return;
    }

    // 获取当前位置
    const currentPos = this.character.getPosition();
    const currentTile = this.tileMap.pixelToTile(currentPos.x, currentPos.y);

    // 寻路
    const obstacles: { x: number; y: number }[] = [];
    const mapData = this.tileMap.getMapData();
    
    for (let y = 0; y < mapData.height; y++) {
      for (let x = 0; x < mapData.width; x++) {
        if (!this.tileMap.isWalkable(x, y)) {
          obstacles.push({ x, y });
        }
      }
    }

    const path = findPath(
      { x: currentTile.x, y: currentTile.y },
      { x: targetTile.x, y: targetTile.y },
      obstacles
    );

    if (path.length > 0) {
      this.path = path;
      this.pathIndex = 0;
      this.isMoving = true;
      this.character.setWalking(true);
    } else {
      console.log('无法找到路径');
    }
  }

  /**
   * 切换地图
   */
  switchMap(mapData: TileMapData): void {
    this.stop();
    this.tileMap = new TileMap(this.canvas, mapData);
    
    // 重置角色位置到地图中央
    const centerX = (mapData.width * mapData.tileSize) / 2;
    const centerY = (mapData.height * mapData.tileSize) / 2;
    this.character.setPosition(centerX, centerY);
    this.character.setWalking(false);
    
    this.isMoving = false;
    this.path = [];
    this.pathIndex = 0;
    this.stepCount = 0;
    
    this.start();
  }

  /**
   * 获取角色位置
   */
  getCharacterPosition(): { x: number; y: number } {
    return this.character.getPosition();
  }

  /**
   * 设置角色位置
   */
  setCharacterPosition(x: number, y: number): void {
    this.character.setPosition(x, y);
  }

  /**
   * 获取当前地图
   */
  getCurrentMap(): TileMapData {
    return this.tileMap.getMapData();
  }
}
