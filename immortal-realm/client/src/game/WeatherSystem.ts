/**
 * 天气系统 - 雨、雪、雾效果
 */

export enum WeatherType {
  NONE = 'none',
  RAIN = 'rain',
  SNOW = 'snow',
  FOG = 'fog',
  STORM = 'storm',
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
}

export class WeatherSystem {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private currentWeather: WeatherType = WeatherType.NONE;
  private particles: Particle[] = [];
  private maxParticles: number = 200;
  private windX: number = 0;
  private windY: number = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('无法获取 Canvas 上下文');
    this.ctx = ctx;
  }

  /**
   * 设置天气类型
   */
  setWeather(type: WeatherType): void {
    this.currentWeather = type;
    this.particles = [];
    this.initParticles();
  }

  /**
   * 设置风力
   */
  setWind(x: number, y: number): void {
    this.windX = x;
    this.windY = y;
  }

  /**
   * 初始化粒子
   */
  private initParticles(): void {
    const count = this.currentWeather === WeatherType.NONE ? 0 : this.maxParticles;

    for (let i = 0; i < count; i++) {
      this.particles.push(this.createParticle());
    }
  }

  /**
   * 创建粒子
   */
  private createParticle(): Particle {
    const particle: Particle = {
      x: Math.random() * this.canvas.width,
      y: Math.random() * this.canvas.height,
      vx: 0,
      vy: 0,
      size: 1,
      alpha: 1,
      life: 1,
    };

    switch (this.currentWeather) {
      case WeatherType.RAIN:
        particle.vx = this.windX + (Math.random() - 0.5) * 2;
        particle.vy = 10 + Math.random() * 5;
        particle.size = 1 + Math.random() * 2;
        particle.alpha = 0.5 + Math.random() * 0.5;
        break;

      case WeatherType.SNOW:
        particle.vx = this.windX + (Math.random() - 0.5) * 1;
        particle.vy = 1 + Math.random() * 2;
        particle.size = 2 + Math.random() * 3;
        particle.alpha = 0.7 + Math.random() * 0.3;
        break;

      case WeatherType.STORM:
        particle.vx = this.windX * 2 + (Math.random() - 0.5) * 5;
        particle.vy = 15 + Math.random() * 10;
        particle.size = 2 + Math.random() * 3;
        particle.alpha = 0.6 + Math.random() * 0.4;
        break;
    }

    return particle;
  }

  /**
   * 更新粒子
   */
  update(): void {
    if (this.currentWeather === WeatherType.NONE) return;

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];

      // 更新位置
      p.x += p.vx;
      p.y += p.vy;

      // 雪花飘动效果
      if (this.currentWeather === WeatherType.SNOW) {
        p.x += Math.sin(p.y * 0.01) * 0.5;
      }

      // 移除超出边界的粒子
      if (
        p.y > this.canvas.height ||
        p.x < -10 ||
        p.x > this.canvas.width + 10
      ) {
        this.particles.splice(i, 1);
        this.particles.push(this.createParticle());
        this.particles[this.particles.length - 1].y = -10;
      }
    }
  }

  /**
   * 绘制天气效果
   */
  draw(): void {
    if (this.currentWeather === WeatherType.NONE) return;

    const ctx = this.ctx;

    // 绘制雾效果
    if (this.currentWeather === WeatherType.FOG) {
      this.drawFog();
      return;
    }

    // 绘制粒子
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = p.alpha;

      switch (this.currentWeather) {
        case WeatherType.RAIN:
        case WeatherType.STORM:
          // 雨滴
          ctx.strokeStyle = '#4A90E2';
          ctx.lineWidth = p.size;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.vx * 2, p.y + p.vy * 2);
          ctx.stroke();
          break;

        case WeatherType.SNOW:
          // 雪花
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();

          // 雪花细节
          if (p.size > 3) {
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 0.5;
            for (let i = 0; i < 6; i++) {
              const angle = (Math.PI / 3) * i;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(
                p.x + Math.cos(angle) * p.size,
                p.y + Math.sin(angle) * p.size
              );
              ctx.stroke();
            }
          }
          break;
      }

      ctx.restore();
    }

    // 暴风雨闪电效果
    if (this.currentWeather === WeatherType.STORM && Math.random() < 0.01) {
      this.drawLightning();
    }
  }

  /**
   * 绘制雾效果
   */
  private drawFog(): void {
    const ctx = this.ctx;
    const gradient = ctx.createLinearGradient(
      0,
      0,
      this.canvas.width,
      this.canvas.height
    );
    gradient.addColorStop(0, 'rgba(200, 200, 200, 0.3)');
    gradient.addColorStop(0.5, 'rgba(200, 200, 200, 0.5)');
    gradient.addColorStop(1, 'rgba(200, 200, 200, 0.3)');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  /**
   * 绘制闪电
   */
  private drawLightning(): void {
    const ctx = this.ctx;
    const startX = Math.random() * this.canvas.width;
    const startY = 0;
    let x = startX;
    let y = startY;

    ctx.save();
    ctx.strokeStyle = '#FFFF00';
    ctx.lineWidth = 3;
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#FFFF00';
    ctx.beginPath();
    ctx.moveTo(x, y);

    while (y < this.canvas.height) {
      x += (Math.random() - 0.5) * 50;
      y += 50 + Math.random() * 50;
      ctx.lineTo(x, y);
    }

    ctx.stroke();
    ctx.restore();

    // 闪光效果
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.restore();
  }

  /**
   * 获取当前天气
   */
  getCurrentWeather(): WeatherType {
    return this.currentWeather;
  }

  /**
   * 清除天气效果
   */
  clear(): void {
    this.currentWeather = WeatherType.NONE;
    this.particles = [];
  }
}
