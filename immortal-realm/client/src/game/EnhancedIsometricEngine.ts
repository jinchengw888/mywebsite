/**
 * 增强版等轴视角游戏引擎 - 集成所有高级功能
 */

import { IsometricMap, MapData, Portal, NPC } from './IsometricMap';
import { AnimeCharacter } from './AnimeCharacter';
import { Camera } from './Camera';
import { WeatherSystem, WeatherType } from './WeatherSystem';
import { Minimap } from './Minimap';
import { ParticleSystem } from './ParticleSystem';
import { AttackAnimation, AttackType, WeaponType } from './AttackAnimation';
import { LightingSystem } from './LightingSystem';

export interface EnhancedEngineConfig {
  canvas: HTMLCanvasElement;
  mapData: MapData;
  portals?: Portal[];
  npcs?: NPC[];
  enableCamera?: boolean;
  enableWeather?: boolean;
  enableMinimap?: boolean;
  enableParticles?: boolean;
  enableLighting?: boolean;
  onPortalClick?: (targetMap: string) => void;
  onNPCClick?: (npcId: string, dialogue: string[]) => void;
  onEncounter?: () => void;
}

export class EnhancedIsometricEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private map: IsometricMap;
  private character: AnimeCharacter;
  private camera: Camera | null = null;
  private weather: WeatherSystem | null = null;
  private minimap: Minimap | null = null;
  private particles: ParticleSystem | null = null;
  private attackAnim: AttackAnimation | null = null;
  private lighting: LightingSystem | null = null;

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

  constructor(config: EnhancedEngineConfig) {
    this.canvas = config.canvas;
    const ctx = this.canvas.getContext('2d');
    if (!ctx) throw new Error('无法获取 Canvas 上下文');
    this.ctx = ctx;

    // 初始化地图
    this.map = new IsometricMap(this.canvas, config.mapData);
    if (config.portals) this.map.setPortals(config.portals);
    if (config.npcs) this.map.setNPCs(config.npcs);

    // 初始化角色
    const centerX = Math.floor(config.mapData.width / 2);
    const centerY = Math.floor(config.mapData.height / 2);
    this.character = new AnimeCharacter(this.canvas, centerX, centerY);
    const screenPos = this.map.gridToScreen(centerX, centerY);
    this.character.setScreenPosition(screenPos.x, screenPos.y);

    // 初始化高级功能
    if (config.enableCamera !== false) {
      this.camera = new Camera({ smoothness: 0.15 });
      this.camera.setCanvasSize(this.canvas.width, this.canvas.height);
    }

    if (config.enableWeather !== false) {
      this.weather = new WeatherSystem(this.canvas);
    }

    if (config.enableMinimap !== false) {
      this.minimap = new Minimap(this.canvas, {
        x: this.canvas.width - 220,
        y: 20,
      });
      this.minimap.setMapData(config.mapData);
    }

    if (config.enableParticles !== false) {
      this.particles = new ParticleSystem(this.canvas);
    }

    if (config.enableLighting !== false) {
      this.lighting = new LightingSystem(this.canvas);
      this.lighting.setAmbientLight(0.7);
      // 添加玩家光源
      this.lighting.addLight(
        this.lighting.createPlayerLight(screenPos.x, screenPos.y)
      );
    }

    this.attackAnim = new AttackAnimation(this.canvas);

    // 设置回调
    this.onPortalClick = config.onPortalClick;
    this.onNPCClick = config.onNPCClick;
    this.onEncounter = config.onEncounter;

    // 绑定事件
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

    this.update(deltaTime);
    this.render(deltaTime);

    this.animationId = requestAnimationFrame(this.gameLoop.bind(this));
  }

  /**
   * 更新游戏状态
   */
  private update(deltaTime: number): void {
    if (this.isMoving) {
      this.moveCharacter(deltaTime);
    }

    // 更新相机
    if (this.camera) {
      const charPos = this.character.getScreenPosition();
      this.camera.follow(charPos.x, charPos.y);
      this.camera.update();
    }

    // 更新天气
    if (this.weather) {
      this.weather.update();
    }

    // 更新粒子
    if (this.particles) {
      this.particles.update(deltaTime);
    }

    // 更新攻击动画
    if (this.attackAnim) {
      this.attackAnim.update(deltaTime);
    }

    // 更新光照
    if (this.lighting) {
      this.lighting.update();
      // 更新玩家光源位置
      const charPos = this.character.getScreenPosition();
      this.lighting.updateLightPosition(0, charPos.x, charPos.y);
    }

    // 更新小地图
    if (this.minimap) {
      const gridPos = this.character.getGridPosition();
      this.minimap.updatePlayerPosition(gridPos.x, gridPos.y);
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
      this.character.setGridPosition(this.targetGridX, this.targetGridY);
      const screenPos = this.map.gridToScreen(this.targetGridX, this.targetGridY);
      this.character.setScreenPosition(screenPos.x, screenPos.y);
      this.isMoving = false;
      this.character.setWalking(false);
      this.stepCount++;

      // 脚印特效
      if (this.particles && Math.random() < 0.3) {
        this.particles.createFootstepEffect(screenPos.x, screenPos.y);
      }

      this.checkEncounter();
    } else {
      const moveX = (dx / distance) * this.moveSpeed * (deltaTime / 16);
      const moveY = (dy / distance) * this.moveSpeed * (deltaTime / 16);

      const newX = currentPos.x + moveX;
      const newY = currentPos.y + moveY;

      this.character.setGridPosition(newX, newY);
      const screenPos = this.map.gridToScreen(newX, newY);
      this.character.setScreenPosition(screenPos.x, screenPos.y);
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

    // 应用相机变换
    if (this.camera) {
      this.camera.apply(this.ctx);
    }

    // 绘制地图
    this.map.draw();

    // 绘制角色
    this.character.draw(deltaTime);

    // 绘制攻击动画
    if (this.attackAnim) {
      this.attackAnim.draw();
    }

    // 绘制粒子
    if (this.particles) {
      this.particles.draw();
    }

    // 恢复相机变换
    if (this.camera) {
      this.camera.restore(this.ctx);
    }

    // 绘制光照（在相机之后）
    if (this.lighting) {
      this.lighting.draw();
    }

    // 绘制天气（在最上层）
    if (this.weather) {
      this.weather.draw();
    }

    // 绘制小地图（UI层）
    if (this.minimap) {
      this.minimap.draw();
    }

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

    // 检查小地图点击
    if (this.minimap && this.minimap.isPointInside(clickX, clickY)) {
      const gridPos = this.minimap.screenToGrid(clickX, clickY);
      if (gridPos) {
        this.moveTo(gridPos.x, gridPos.y);
      }
      return;
    }

    // 转换为世界坐标
    let worldX = clickX;
    let worldY = clickY;
    if (this.camera) {
      const worldPos = this.camera.screenToWorld(clickX, clickY);
      worldX = worldPos.x;
      worldY = worldPos.y;
    }

    // 检查传送门
    const portal = this.map.getPortalAt(worldX, worldY);
    if (portal && this.onPortalClick) {
      if (this.particles) {
        this.particles.createPortalEffect(worldX, worldY);
      }
      this.onPortalClick(portal.targetMap);
      return;
    }

    // 检查NPC
    const npc = this.map.getNPCAt(worldX, worldY);
    if (npc && this.onNPCClick) {
      this.onNPCClick(npc.id, npc.dialogue);
      return;
    }

    // 移动到目标位置
    const grid = this.map.screenToGrid(worldX, worldY);
    this.moveTo(grid.x, grid.y);
  }

  /**
   * 移动到指定网格位置
   */
  private moveTo(gridX: number, gridY: number): void {
    const mapData = this.map.getMapData();
    if (gridX < 0 || gridX >= mapData.width || gridY < 0 || gridY >= mapData.height) {
      return;
    }

    if (!this.map.isWalkable(gridX, gridY)) {
      console.log('目标位置不可行走');
      return;
    }

    this.targetGridX = gridX;
    this.targetGridY = gridY;
    this.isMoving = true;
    this.character.setWalking(true);
  }

  /**
   * 执行攻击
   */
  attack(attackType: AttackType = AttackType.SLASH, weaponType: WeaponType = WeaponType.SWORD): void {
    if (!this.attackAnim) return;

    const charPos = this.character.getScreenPosition();
    this.attackAnim.startAttack(charPos.x, charPos.y, attackType, weaponType);

    // 攻击特效
    if (this.particles) {
      this.particles.createExplosionEffect(charPos.x + 30, charPos.y);
    }

    // 相机震动
    if (this.camera) {
      this.camera.shake(5, 200);
    }
  }

  /**
   * 设置天气
   */
  setWeather(type: WeatherType): void {
    if (this.weather) {
      this.weather.setWeather(type);
    }
  }

  /**
   * 设置环境光
   */
  setAmbientLight(intensity: number): void {
    if (this.lighting) {
      this.lighting.setAmbientLight(intensity);
    }
  }

  /**
   * 切换地图
   */
  switchMap(mapData: MapData, portals?: Portal[], npcs?: NPC[]): void {
    this.stop();
    this.map = new IsometricMap(this.canvas, mapData);
    if (portals) this.map.setPortals(portals);
    if (npcs) this.map.setNPCs(npcs);

    const centerX = Math.floor(mapData.width / 2);
    const centerY = Math.floor(mapData.height / 2);
    this.character.setGridPosition(centerX, centerY);
    const screenPos = this.map.gridToScreen(centerX, centerY);
    this.character.setScreenPosition(screenPos.x, screenPos.y);
    this.character.setWalking(false);

    if (this.minimap) {
      this.minimap.setMapData(mapData);
    }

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
