/**
 * 粒子效果系统 - 传送门、脚印、爆炸等特效
 */

export enum ParticleType {
  PORTAL = 'portal',
  FOOTSTEP = 'footstep',
  EXPLOSION = 'explosion',
  SPARKLE = 'sparkle',
  HEAL = 'heal',
  DAMAGE = 'damage',
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  rotation: number;
  rotationSpeed: number;
  type: ParticleType;
}

export class ParticleSystem {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private particles: Particle[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('无法获取 Canvas 上下文');
    this.ctx = ctx;
  }

  /**
   * 发射粒子
   */
  emit(type: ParticleType, x: number, y: number, count: number = 10): void {
    for (let i = 0; i < count; i++) {
      this.particles.push(this.createParticle(type, x, y));
    }
  }

  /**
   * 创建粒子
   */
  private createParticle(type: ParticleType, x: number, y: number): Particle {
    const particle: Particle = {
      x,
      y,
      vx: 0,
      vy: 0,
      size: 5,
      color: '#FFF',
      alpha: 1,
      life: 1,
      maxLife: 1,
      rotation: 0,
      rotationSpeed: 0,
      type,
    };

    switch (type) {
      case ParticleType.PORTAL:
        // 传送门粒子
        const angle = Math.random() * Math.PI * 2;
        const speed = 2 + Math.random() * 3;
        particle.vx = Math.cos(angle) * speed;
        particle.vy = Math.sin(angle) * speed;
        particle.size = 3 + Math.random() * 5;
        particle.color = ['#9370DB', '#BA55D3', '#DDA0DD'][Math.floor(Math.random() * 3)];
        particle.maxLife = 1 + Math.random();
        particle.life = particle.maxLife;
        particle.rotationSpeed = (Math.random() - 0.5) * 0.2;
        break;

      case ParticleType.FOOTSTEP:
        // 脚印粒子
        particle.vx = (Math.random() - 0.5) * 0.5;
        particle.vy = -0.5 - Math.random() * 0.5;
        particle.size = 2 + Math.random() * 3;
        particle.color = 'rgba(150, 150, 150, 0.5)';
        particle.maxLife = 0.5 + Math.random() * 0.5;
        particle.life = particle.maxLife;
        break;

      case ParticleType.EXPLOSION:
        // 爆炸粒子
        const explosionAngle = Math.random() * Math.PI * 2;
        const explosionSpeed = 3 + Math.random() * 5;
        particle.vx = Math.cos(explosionAngle) * explosionSpeed;
        particle.vy = Math.sin(explosionAngle) * explosionSpeed;
        particle.size = 5 + Math.random() * 10;
        particle.color = ['#FF6B6B', '#FFA500', '#FFD700'][Math.floor(Math.random() * 3)];
        particle.maxLife = 0.8 + Math.random() * 0.4;
        particle.life = particle.maxLife;
        break;

      case ParticleType.SPARKLE:
        // 闪光粒子
        particle.vx = (Math.random() - 0.5) * 2;
        particle.vy = -2 - Math.random() * 2;
        particle.size = 2 + Math.random() * 4;
        particle.color = '#FFD700';
        particle.maxLife = 1 + Math.random();
        particle.life = particle.maxLife;
        particle.rotationSpeed = (Math.random() - 0.5) * 0.3;
        break;

      case ParticleType.HEAL:
        // 治疗粒子
        particle.vx = (Math.random() - 0.5) * 1;
        particle.vy = -1 - Math.random() * 2;
        particle.size = 3 + Math.random() * 5;
        particle.color = '#00FF00';
        particle.maxLife = 1.5 + Math.random();
        particle.life = particle.maxLife;
        break;

      case ParticleType.DAMAGE:
        // 伤害粒子
        particle.vx = (Math.random() - 0.5) * 3;
        particle.vy = -2 - Math.random() * 3;
        particle.size = 4 + Math.random() * 6;
        particle.color = '#FF0000';
        particle.maxLife = 1 + Math.random() * 0.5;
        particle.life = particle.maxLife;
        break;
    }

    return particle;
  }

  /**
   * 更新粒子
   */
  update(deltaTime: number): void {
    const dt = deltaTime / 1000; // 转换为秒

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];

      // 更新位置
      p.x += p.vx;
      p.y += p.vy;

      // 应用重力（某些类型）
      if (
        p.type === ParticleType.EXPLOSION ||
        p.type === ParticleType.FOOTSTEP ||
        p.type === ParticleType.DAMAGE
      ) {
        p.vy += 0.2; // 重力
      }

      // 更新旋转
      p.rotation += p.rotationSpeed;

      // 更新生命值
      p.life -= dt;

      // 更新透明度
      p.alpha = Math.max(0, p.life / p.maxLife);

      // 移除死亡粒子
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  /**
   * 绘制粒子
   */
  draw(): void {
    const ctx = this.ctx;

    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);

      switch (p.type) {
        case ParticleType.PORTAL:
          // 绘制星形
          ctx.fillStyle = p.color;
          ctx.beginPath();
          for (let i = 0; i < 5; i++) {
            const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
            const x = Math.cos(angle) * p.size;
            const y = Math.sin(angle) * p.size;
            if (i === 0) {
              ctx.moveTo(x, y);
            } else {
              ctx.lineTo(x, y);
            }
          }
          ctx.closePath();
          ctx.fill();
          break;

        case ParticleType.FOOTSTEP:
          // 绘制圆形
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
          break;

        case ParticleType.EXPLOSION:
          // 绘制火焰形状
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();

          // 外圈光晕
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 1.5, 0, Math.PI * 2);
          ctx.stroke();
          break;

        case ParticleType.SPARKLE:
          // 绘制十字星
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-p.size, 0);
          ctx.lineTo(p.size, 0);
          ctx.moveTo(0, -p.size);
          ctx.lineTo(0, p.size);
          ctx.stroke();
          break;

        case ParticleType.HEAL:
          // 绘制加号
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 4, -p.size, p.size / 2, p.size * 2);
          ctx.fillRect(-p.size, -p.size / 4, p.size * 2, p.size / 2);
          break;

        case ParticleType.DAMAGE:
          // 绘制减号
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size, -p.size / 4, p.size * 2, p.size / 2);
          break;
      }

      ctx.restore();
    }
  }

  /**
   * 创建传送门特效
   */
  createPortalEffect(x: number, y: number): void {
    // 持续发射粒子
    const emitInterval = setInterval(() => {
      this.emit(ParticleType.PORTAL, x, y, 3);
    }, 100);

    // 3秒后停止
    setTimeout(() => {
      clearInterval(emitInterval);
    }, 3000);
  }

  /**
   * 创建脚印特效
   */
  createFootstepEffect(x: number, y: number): void {
    this.emit(ParticleType.FOOTSTEP, x, y, 5);
  }

  /**
   * 创建爆炸特效
   */
  createExplosionEffect(x: number, y: number): void {
    this.emit(ParticleType.EXPLOSION, x, y, 30);
    this.emit(ParticleType.SPARKLE, x, y, 20);
  }

  /**
   * 创建治疗特效
   */
  createHealEffect(x: number, y: number): void {
    this.emit(ParticleType.HEAL, x, y, 15);
    this.emit(ParticleType.SPARKLE, x, y, 10);
  }

  /**
   * 创建伤害特效
   */
  createDamageEffect(x: number, y: number): void {
    this.emit(ParticleType.DAMAGE, x, y, 20);
  }

  /**
   * 获取粒子数量
   */
  getParticleCount(): number {
    return this.particles.length;
  }

  /**
   * 清除所有粒子
   */
  clear(): void {
    this.particles = [];
  }
}
