/**
 * 相机系统 - 支持跟随、缩放、平滑移动
 */

export interface CameraConfig {
  x: number;
  y: number;
  zoom: number;
  smoothness: number; // 0-1，越大越平滑
}

export class Camera {
  private x: number;
  private y: number;
  private targetX: number;
  private targetY: number;
  private zoom: number = 1;
  private targetZoom: number = 1;
  private smoothness: number = 0.1;
  private canvasWidth: number;
  private canvasHeight: number;

  // 边界限制
  private minX: number = 0;
  private maxX: number = Infinity;
  private minY: number = 0;
  private maxY: number = Infinity;

  constructor(config: Partial<CameraConfig> = {}) {
    this.x = config.x || 0;
    this.y = config.y || 0;
    this.targetX = this.x;
    this.targetY = this.y;
    this.zoom = config.zoom || 1;
    this.targetZoom = this.zoom;
    this.smoothness = config.smoothness || 0.1;
    this.canvasWidth = 800;
    this.canvasHeight = 600;
  }

  /**
   * 设置画布尺寸
   */
  setCanvasSize(width: number, height: number): void {
    this.canvasWidth = width;
    this.canvasHeight = height;
  }

  /**
   * 设置边界
   */
  setBounds(minX: number, maxX: number, minY: number, maxY: number): void {
    this.minX = minX;
    this.maxX = maxX;
    this.minY = minY;
    this.maxY = maxY;
  }

  /**
   * 跟随目标（平滑移动）
   */
  follow(targetX: number, targetY: number): void {
    this.targetX = targetX - this.canvasWidth / 2;
    this.targetY = targetY - this.canvasHeight / 2;
  }

  /**
   * 立即移动到目标
   */
  moveTo(x: number, y: number): void {
    this.x = x;
    this.y = y;
    this.targetX = x;
    this.targetY = y;
  }

  /**
   * 设置缩放
   */
  setZoom(zoom: number): void {
    this.targetZoom = Math.max(0.5, Math.min(2, zoom));
  }

  /**
   * 更新相机位置（每帧调用）
   */
  update(): void {
    // 平滑移动
    this.x += (this.targetX - this.x) * this.smoothness;
    this.y += (this.targetY - this.y) * this.smoothness;

    // 平滑缩放
    this.zoom += (this.targetZoom - this.zoom) * this.smoothness;

    // 应用边界限制
    this.x = Math.max(this.minX, Math.min(this.maxX - this.canvasWidth, this.x));
    this.y = Math.max(this.minY, Math.min(this.maxY - this.canvasHeight, this.y));
  }

  /**
   * 应用相机变换到Canvas上下文
   */
  apply(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.translate(-this.x, -this.y);
    ctx.scale(this.zoom, this.zoom);
  }

  /**
   * 恢复Canvas上下文
   */
  restore(ctx: CanvasRenderingContext2D): void {
    ctx.restore();
  }

  /**
   * 世界坐标转屏幕坐标
   */
  worldToScreen(worldX: number, worldY: number): { x: number; y: number } {
    return {
      x: (worldX - this.x) * this.zoom,
      y: (worldY - this.y) * this.zoom,
    };
  }

  /**
   * 屏幕坐标转世界坐标
   */
  screenToWorld(screenX: number, screenY: number): { x: number; y: number } {
    return {
      x: screenX / this.zoom + this.x,
      y: screenY / this.zoom + this.y,
    };
  }

  /**
   * 获取相机位置
   */
  getPosition(): { x: number; y: number } {
    return { x: this.x, y: this.y };
  }

  /**
   * 获取缩放级别
   */
  getZoom(): number {
    return this.zoom;
  }

  /**
   * 设置平滑度
   */
  setSmoothness(smoothness: number): void {
    this.smoothness = Math.max(0, Math.min(1, smoothness));
  }

  /**
   * 震动效果
   */
  shake(intensity: number, duration: number): void {
    const startTime = Date.now();
    const originalX = this.x;
    const originalY = this.y;

    const shakeInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      if (elapsed >= duration) {
        clearInterval(shakeInterval);
        this.x = originalX;
        this.y = originalY;
        return;
      }

      const progress = 1 - elapsed / duration;
      const shakeX = (Math.random() - 0.5) * intensity * progress;
      const shakeY = (Math.random() - 0.5) * intensity * progress;
      this.x = originalX + shakeX;
      this.y = originalY + shakeY;
    }, 16);
  }
}
