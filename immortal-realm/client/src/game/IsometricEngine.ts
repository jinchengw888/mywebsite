/**
 * 等轴视角游戏引擎 - 整合地图和角色
 */

import { IsometricMap, MapData, Portal, NPC } from './IsometricMap';
import { AnimeCharacter } from './AnimeCharacter';

export interface IsometricEngineConfig {
  canvas: HTMLCanvasElement;
  mapData: MapData;
  portals?: Portal[];
  npcs?: NPC[];
  onPortalClick?: (targetMap: string) => void;
  onNPCClick?: (npcId: string, dialogue: string[]) => void;
  onEncounter?: () => void;
}

export class IsometricEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private map: IsometricMap;
  private character: AnimeCharacter;
  private isMoving: boolean = false;
  private targetGridX: number = 0;
  private targetGridY: number = 0;
  private moveSpeed: number = 0.1;
  private lastTime: number = 0;
  private animationId: number | null = null;

  // 回调
  private onPortalClick?: (targetMap: string) => void;
  private onNPCClick?: (npcId: string, dialogue: string[]) => void;
  private onEncounter?: () => void;

  // 遇敌系统
  private stepCount: number = 0;
  private encounterRate: number = 0.03;

  constructor(config: IsometricEngineConfig) {
    this.canvas = config.canvas;
    const ctx = this.canvas.getContext('2d');
    if (!ctx) throw new Error('无法获取 Canvas 上下文');
    this.ctx = ctx;

    // 初始化地图
    this.map = new IsometricMap(this.canvas, config.mapData);
    if (config.portals) this.map.setPortals(config.portals);
    if (config.npcs) this.map.setNPCs(config.npcs);

    // 初始化角色（放在地图中央）
    const centerX = Math.floor(config.mapData.width / 2);
    const centerY = Math.floor(config.mapData.height / 2);
    this.character = new AnimeCharacter(this.canvas, centerX, centerY);

    // 更新角色屏幕位置
    const screenPos = this.map.gridToScreen(centerX, centerY);
    this.character.setScreenPosition(screenPos.x, screenPos.y);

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
    if (this.isMoving) {
      this.moveCharacter(deltaTime);
    }
  }

  /**
   * 移动角色
   */
  private moveCharacter(deltaTime: number): void {
    const currentPos = this.character.getGridPosition();
    const dx = this.targetGridX - currentPos.x;
    const dy = this.targetGridY - currentPos.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < 0.1) {
      // 到达目标
      this.character.setGridPosition(this.targetGridX, this.targetGridY);
      const screenPos = this.map.gridToScreen(this.targetGridX, this.targetGridY);
      this.character.setScreenPosition(screenPos.x, screenPos.y);
      this.isMoving = false;
      this.character.setWalking(false);
      this.stepCount++;

      // 检查遇敌
      this.checkEncounter();
    } else {
      // 继续移动
      const moveX = (dx / distance) * this.moveSpeed * (deltaTime / 16);
      const moveY = (dy / distance) * this.moveSpeed * (deltaTime / 16);
      
      const newX = currentPos.x + moveX;
      const newY = currentPos.y + moveY;
      
      this.character.setGridPosition(newX, newY);
      const screenPos = this.map.gridToScreen(newX, newY);
      this.character.setScreenPosition(screenPos.x, screenPos.y);
      
      // 设置方向
      this.character.setDirectionFromMovement(dx, dy);
    }
  }

  /**
   * 检查随机遇敌
   */
  private checkEncounter(): void {
    if (Math.random() < this.encounterRate && this.onEncounter) {
      this.onEncounter();
    }
  }

  /**
   * 渲染游戏画面
   */
  private render(deltaTime: number): void {
    // 清空画布
    this.ctx.fillStyle = '#1a1a2e';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // 绘制地图
    this.map.draw();

    // 绘制角色
    this.character.draw(deltaTime);

    // 绘制目标指示器
    if (this.isMoving) {
      this.drawTargetIndicator();
    }
  }

  /**
   * 绘制目标指示器
   */
  private drawTargetIndicator(): void {
    const screenPos = this.map.gridToScreen(this.targetGridX, this.targetGridY);
    const ctx = this.ctx;

    ctx.strokeStyle = '#FFD700';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.arc(screenPos.x, screenPos.y, 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  /**
   * 处理点击事件
   */
  private handleClick(event: MouseEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const clickY = event.clientY - rect.top;

    // 检查传送门
    const portal = this.map.getPortalAt(clickX, clickY);
    if (portal && this.onPortalClick) {
      this.onPortalClick(portal.targetMap);
      return;
    }

    // 检查NPC
    const npc = this.map.getNPCAt(clickX, clickY);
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
  private moveTo(screenX: number, screenY: number): void {
    const grid = this.map.screenToGrid(screenX, screenY);

    // 检查边界
    const mapData = this.map.getMapData();
    if (grid.x < 0 || grid.x >= mapData.width || grid.y < 0 || grid.y >= mapData.height) {
      return;
    }

    // 检查是否可行走
    if (!this.map.isWalkable(grid.x, grid.y)) {
      console.log('目标位置不可行走');
      return;
    }

    // 设置目标
    this.targetGridX = grid.x;
    this.targetGridY = grid.y;
    this.isMoving = true;
    this.character.setWalking(true);
  }

  /**
   * 切换地图
   */
  switchMap(mapData: MapData, portals?: Portal[], npcs?: NPC[]): void {
    this.stop();
    this.map = new IsometricMap(this.canvas, mapData);
    if (portals) this.map.setPortals(portals);
    if (npcs) this.map.setNPCs(npcs);

    // 重置角色位置
    const centerX = Math.floor(mapData.width / 2);
    const centerY = Math.floor(mapData.height / 2);
    this.character.setGridPosition(centerX, centerY);
    const screenPos = this.map.gridToScreen(centerX, centerY);
    this.character.setScreenPosition(screenPos.x, screenPos.y);
    this.character.setWalking(false);

    this.isMoving = false;
    this.stepCount = 0;

    this.start();
  }

  /**
   * 获取角色位置
   */
  getCharacterPosition(): { gridX: number; gridY: number } {
    const pos = this.character.getGridPosition();
    return { gridX: pos.x, gridY: pos.y };
  }
}
