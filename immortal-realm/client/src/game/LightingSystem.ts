/**
 * 动态光照和阴影系统
 */

export interface Light {
  x: number;
  y: number;
  radius: number;
  intensity: number;
  color: string;
  flicker: boolean;
}

export class LightingSystem {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private lights: Light[] = [];
  private ambientLight: number = 0.3; // 环境光强度 0-1
  private shadowCanvas: HTMLCanvasElement;
  private shadowCtx: CanvasRenderingContext2D;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('无法获取 Canvas 上下文');
    this.ctx = ctx;

    // 创建阴影层画布
    this.shadowCanvas = document.createElement('canvas');
    this.shadowCanvas.width = canvas.width;
    this.shadowCanvas.height = canvas.height;
    const shadowCtx = this.shadowCanvas.getContext('2d');
    if (!shadowCtx) throw new Error('无法创建阴影画布');
    this.shadowCtx = shadowCtx;
  }

  /**
   * 添加光源
   */
  addLight(light: Light): void {
    this.lights.push(light);
  }

  /**
   * 移除光源
   */
  removeLight(index: number): void {
    this.lights.splice(index, 1);
  }

  /**
   * 清除所有光源
   */
  clearLights(): void {
    this.lights = [];
  }

  /**
   * 设置环境光
   */
  setAmbientLight(intensity: number): void {
    this.ambientLight = Math.max(0, Math.min(1, intensity));
  }

  /**
   * 更新光源（闪烁效果）
   */
  update(): void {
    for (const light of this.lights) {
      if (light.flicker) {
        light.intensity = 0.7 + Math.random() * 0.3;
      }
    }
  }

  /**
   * 绘制光照效果
   */
  draw(): void {
    // 清空阴影层
    this.shadowCtx.clearRect(0, 0, this.shadowCanvas.width, this.shadowCanvas.height);

    // 绘制环境暗度
    this.shadowCtx.fillStyle = `rgba(0, 0, 0, ${1 - this.ambientLight})`;
    this.shadowCtx.fillRect(0, 0, this.shadowCanvas.width, this.shadowCanvas.height);

    // 使用混合模式绘制光源
    this.shadowCtx.globalCompositeOperation = 'destination-out';

    for (const light of this.lights) {
      this.drawLight(light);
    }

    // 将阴影层绘制到主画布
    this.shadowCtx.globalCompositeOperation = 'source-over';
    this.ctx.drawImage(this.shadowCanvas, 0, 0);
  }

  /**
   * 绘制单个光源
   */
  private drawLight(light: Light): void {
    const gradient = this.shadowCtx.createRadialGradient(
      light.x,
      light.y,
      0,
      light.x,
      light.y,
      light.radius
    );

    // 根据光源颜色和强度创建渐变
    const alpha = light.intensity;
    gradient.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
    gradient.addColorStop(0.5, `rgba(255, 255, 255, ${alpha * 0.5})`);
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

    this.shadowCtx.fillStyle = gradient;
    this.shadowCtx.beginPath();
    this.shadowCtx.arc(light.x, light.y, light.radius, 0, Math.PI * 2);
    this.shadowCtx.fill();
  }

  /**
   * 绘制彩色光源（不使用阴影层）
   */
  drawColoredLight(light: Light): void {
    const ctx = this.ctx;
    const gradient = ctx.createRadialGradient(
      light.x,
      light.y,
      0,
      light.x,
      light.y,
      light.radius
    );

    // 解析颜色
    const color = this.hexToRgb(light.color);
    if (!color) return;

    const alpha = light.intensity;
    gradient.addColorStop(0, `rgba(${color.r}, ${color.g}, ${color.b}, ${alpha * 0.8})`);
    gradient.addColorStop(0.5, `rgba(${color.r}, ${color.g}, ${color.b}, ${alpha * 0.4})`);
    gradient.addColorStop(1, `rgba(${color.r}, ${color.g}, ${color.b}, 0)`);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(light.x, light.y, light.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /**
   * 绘制所有彩色光源
   */
  drawColoredLights(): void {
    for (const light of this.lights) {
      this.drawColoredLight(light);
    }
  }

  /**
   * 绘制物体阴影
   */
  drawShadow(
    objectX: number,
    objectY: number,
    objectWidth: number,
    objectHeight: number,
    lightX: number,
    lightY: number
  ): void {
    const ctx = this.ctx;

    // 计算阴影方向
    const dx = objectX - lightX;
    const dy = objectY - lightY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance === 0) return;

    // 阴影长度与距离成反比
    const shadowLength = Math.min(100, 5000 / distance);
    const angle = Math.atan2(dy, dx);

    // 阴影偏移
    const shadowX = objectX + Math.cos(angle) * shadowLength;
    const shadowY = objectY + Math.sin(angle) * shadowLength;

    // 绘制阴影
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = '#000';

    ctx.beginPath();
    ctx.ellipse(
      shadowX,
      shadowY,
      objectWidth / 2,
      objectHeight / 4,
      angle,
      0,
      Math.PI * 2
    );
    ctx.fill();

    ctx.restore();
  }

  /**
   * 创建火把光源
   */
  createTorchLight(x: number, y: number): Light {
    return {
      x,
      y,
      radius: 150,
      intensity: 0.8,
      color: '#FFA500',
      flicker: true,
    };
  }

  /**
   * 创建魔法光源
   */
  createMagicLight(x: number, y: number, color: string = '#9370DB'): Light {
    return {
      x,
      y,
      radius: 100,
      intensity: 0.9,
      color,
      flicker: false,
    };
  }

  /**
   * 创建玩家光源
   */
  createPlayerLight(x: number, y: number): Light {
    return {
      x,
      y,
      radius: 120,
      intensity: 0.7,
      color: '#FFD700',
      flicker: false,
    };
  }

  /**
   * 昼夜循环效果
   */
  setTimeOfDay(hour: number): void {
    // hour: 0-23
    if (hour >= 6 && hour < 18) {
      // 白天
      this.ambientLight = 0.9;
    } else if (hour >= 18 && hour < 20) {
      // 黄昏
      this.ambientLight = 0.5;
    } else if (hour >= 20 || hour < 6) {
      // 夜晚
      this.ambientLight = 0.2;
    } else {
      // 黎明
      this.ambientLight = 0.4;
    }
  }

  /**
   * 更新光源位置
   */
  updateLightPosition(index: number, x: number, y: number): void {
    if (this.lights[index]) {
      this.lights[index].x = x;
      this.lights[index].y = y;
    }
  }

  /**
   * 获取所有光源
   */
  getLights(): Light[] {
    return this.lights;
  }

  /**
   * 辅助函数：十六进制颜色转RGB
   */
  private hexToRgb(hex: string): { r: number; g: number; b: number } | null {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16),
        }
      : null;
  }

  /**
   * 调整画布尺寸
   */
  resize(width: number, height: number): void {
    this.shadowCanvas.width = width;
    this.shadowCanvas.height = height;
  }
}
