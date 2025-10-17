/**
 * 攻击动画系统 - 武器挥舞、技能特效
 */

export enum AttackType {
  SLASH = 'slash',       // 斩击
  THRUST = 'thrust',     // 突刺
  SWING = 'swing',       // 横扫
  MAGIC = 'magic',       // 魔法
  SHOOT = 'shoot',       // 射击
}

export enum WeaponType {
  SWORD = 'sword',
  SPEAR = 'spear',
  AXE = 'axe',
  BOW = 'bow',
  STAFF = 'staff',
}

interface AttackFrame {
  weaponX: number;
  weaponY: number;
  weaponAngle: number;
  weaponScale: number;
  effectAlpha: number;
}

export class AttackAnimation {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private isAttacking: boolean = false;
  private attackType: AttackType = AttackType.SLASH;
  private weaponType: WeaponType = WeaponType.SWORD;
  private currentFrame: number = 0;
  private totalFrames: number = 10;
  private frameTime: number = 50;
  private frameTimer: number = 0;
  private x: number = 0;
  private y: number = 0;
  private direction: number = 0; // 0-7 方向

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('无法获取 Canvas 上下文');
    this.ctx = ctx;
  }

  /**
   * 开始攻击动画
   */
  startAttack(
    x: number,
    y: number,
    attackType: AttackType,
    weaponType: WeaponType,
    direction: number = 0
  ): void {
    this.isAttacking = true;
    this.x = x;
    this.y = y;
    this.attackType = attackType;
    this.weaponType = weaponType;
    this.direction = direction;
    this.currentFrame = 0;
    this.frameTimer = 0;
  }

  /**
   * 更新动画
   */
  update(deltaTime: number): void {
    if (!this.isAttacking) return;

    this.frameTimer += deltaTime;

    if (this.frameTimer >= this.frameTime) {
      this.frameTimer = 0;
      this.currentFrame++;

      if (this.currentFrame >= this.totalFrames) {
        this.isAttacking = false;
        this.currentFrame = 0;
      }
    }
  }

  /**
   * 绘制攻击动画
   */
  draw(): void {
    if (!this.isAttacking) return;

    const frame = this.getAttackFrame();
    this.drawWeapon(frame);
    this.drawEffect(frame);
  }

  /**
   * 获取当前帧的动画数据
   */
  private getAttackFrame(): AttackFrame {
    const progress = this.currentFrame / this.totalFrames;
    const frame: AttackFrame = {
      weaponX: 0,
      weaponY: 0,
      weaponAngle: 0,
      weaponScale: 1,
      effectAlpha: 0,
    };

    switch (this.attackType) {
      case AttackType.SLASH:
        // 斩击：从上到下
        frame.weaponAngle = -Math.PI / 4 + (progress * Math.PI) / 2;
        frame.weaponX = Math.cos(frame.weaponAngle) * 30;
        frame.weaponY = Math.sin(frame.weaponAngle) * 30;
        frame.effectAlpha = progress < 0.5 ? progress * 2 : (1 - progress) * 2;
        break;

      case AttackType.THRUST:
        // 突刺：向前推进
        frame.weaponX = progress * 40;
        frame.weaponY = 0;
        frame.weaponAngle = 0;
        frame.weaponScale = 1 + progress * 0.3;
        frame.effectAlpha = progress < 0.3 ? 0 : (progress - 0.3) * 2;
        break;

      case AttackType.SWING:
        // 横扫：180度挥舞
        frame.weaponAngle = -Math.PI / 2 + progress * Math.PI;
        frame.weaponX = Math.cos(frame.weaponAngle) * 35;
        frame.weaponY = Math.sin(frame.weaponAngle) * 35;
        frame.effectAlpha = Math.sin(progress * Math.PI);
        break;

      case AttackType.MAGIC:
        // 魔法：蓄力释放
        if (progress < 0.5) {
          frame.weaponScale = 1 + progress;
          frame.effectAlpha = progress * 2;
        } else {
          frame.weaponScale = 2 - progress;
          frame.effectAlpha = (1 - progress) * 2;
        }
        frame.weaponY = -20 - progress * 10;
        break;

      case AttackType.SHOOT:
        // 射击：拉弓射箭
        if (progress < 0.3) {
          frame.weaponX = -progress * 30;
        } else {
          frame.weaponX = -10 + (progress - 0.3) * 50;
        }
        frame.effectAlpha = progress > 0.3 ? 1 : 0;
        break;
    }

    return frame;
  }

  /**
   * 绘制武器
   */
  private drawWeapon(frame: AttackFrame): void {
    const ctx = this.ctx;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.direction * (Math.PI / 4));
    ctx.translate(frame.weaponX, frame.weaponY);
    ctx.rotate(frame.weaponAngle);
    ctx.scale(frame.weaponScale, frame.weaponScale);

    switch (this.weaponType) {
      case WeaponType.SWORD:
        this.drawSword();
        break;
      case WeaponType.SPEAR:
        this.drawSpear();
        break;
      case WeaponType.AXE:
        this.drawAxe();
        break;
      case WeaponType.BOW:
        this.drawBow();
        break;
      case WeaponType.STAFF:
        this.drawStaff();
        break;
    }

    ctx.restore();
  }

  /**
   * 绘制剑
   */
  private drawSword(): void {
    const ctx = this.ctx;

    // 剑刃
    ctx.fillStyle = '#C0C0C0';
    ctx.beginPath();
    ctx.moveTo(0, -25);
    ctx.lineTo(3, -5);
    ctx.lineTo(3, 5);
    ctx.lineTo(0, 10);
    ctx.lineTo(-3, 5);
    ctx.lineTo(-3, -5);
    ctx.closePath();
    ctx.fill();

    // 剑柄
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(-2, 5, 4, 8);

    // 护手
    ctx.fillStyle = '#FFD700';
    ctx.fillRect(-5, 5, 10, 2);
  }

  /**
   * 绘制长矛
   */
  private drawSpear(): void {
    const ctx = this.ctx;

    // 矛杆
    ctx.strokeStyle = '#8B4513';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -30);
    ctx.lineTo(0, 15);
    ctx.stroke();

    // 矛头
    ctx.fillStyle = '#C0C0C0';
    ctx.beginPath();
    ctx.moveTo(0, -35);
    ctx.lineTo(4, -25);
    ctx.lineTo(0, -30);
    ctx.lineTo(-4, -25);
    ctx.closePath();
    ctx.fill();
  }

  /**
   * 绘制斧头
   */
  private drawAxe(): void {
    const ctx = this.ctx;

    // 斧柄
    ctx.strokeStyle = '#8B4513';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(0, 15);
    ctx.stroke();

    // 斧刃
    ctx.fillStyle = '#A9A9A9';
    ctx.beginPath();
    ctx.moveTo(-2, -20);
    ctx.lineTo(-15, -15);
    ctx.lineTo(-15, -10);
    ctx.lineTo(-2, -15);
    ctx.closePath();
    ctx.fill();
  }

  /**
   * 绘制弓
   */
  private drawBow(): void {
    const ctx = this.ctx;

    // 弓身
    ctx.strokeStyle = '#8B4513';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 20, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();

    // 弓弦
    ctx.strokeStyle = '#FFF';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(0, 20);
    ctx.stroke();
  }

  /**
   * 绘制法杖
   */
  private drawStaff(): void {
    const ctx = this.ctx;

    // 杖身
    ctx.strokeStyle = '#8B4513';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -30);
    ctx.lineTo(0, 15);
    ctx.stroke();

    // 宝石
    ctx.fillStyle = '#9370DB';
    ctx.beginPath();
    ctx.arc(0, -30, 6, 0, Math.PI * 2);
    ctx.fill();

    // 光晕
    ctx.strokeStyle = '#BA55D3';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -30, 8, 0, Math.PI * 2);
    ctx.stroke();
  }

  /**
   * 绘制攻击特效
   */
  private drawEffect(frame: AttackFrame): void {
    const ctx = this.ctx;

    if (frame.effectAlpha <= 0) return;

    ctx.save();
    ctx.globalAlpha = frame.effectAlpha;
    ctx.translate(this.x, this.y);
    ctx.rotate(this.direction * (Math.PI / 4));

    switch (this.attackType) {
      case AttackType.SLASH:
      case AttackType.SWING:
        // 斩击轨迹
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 40);
        gradient.addColorStop(0, 'rgba(255, 255, 255, 0.8)');
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, 40, 0, Math.PI * 2);
        ctx.fill();
        break;

      case AttackType.MAGIC:
        // 魔法光圈
        for (let i = 0; i < 3; i++) {
          ctx.strokeStyle = `rgba(147, 112, 219, ${0.5 - i * 0.15})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, 0, 20 + i * 10, 0, Math.PI * 2);
          ctx.stroke();
        }
        break;

      case AttackType.SHOOT:
        // 箭矢轨迹
        ctx.strokeStyle = 'rgba(255, 215, 0, 0.8)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(frame.weaponX, frame.weaponY);
        ctx.stroke();
        break;
    }

    ctx.restore();
  }

  /**
   * 检查是否正在攻击
   */
  isActive(): boolean {
    return this.isAttacking;
  }

  /**
   * 停止攻击
   */
  stop(): void {
    this.isAttacking = false;
    this.currentFrame = 0;
  }
}
