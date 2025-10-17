/**
 * 角色精灵系统 - 支持4方向动画
 */

export enum Direction {
  DOWN = 0,   // 下
  LEFT = 1,   // 左
  RIGHT = 2,  // 右
  UP = 3      // 上
}

export interface SpriteFrame {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface AnimationConfig {
  frames: number;
  frameTime: number; // 每帧持续时间（毫秒）
}

export class CharacterSprite {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private x: number;
  private y: number;
  private direction: Direction = Direction.DOWN;
  private isWalking: boolean = false;
  private currentFrame: number = 0;
  private frameTimer: number = 0;
  private animationConfig: AnimationConfig = {
    frames: 4,
    frameTime: 150
  };

  // 精灵尺寸
  private spriteWidth: number = 32;
  private spriteHeight: number = 48;
  private scale: number = 1.5;

  constructor(canvas: HTMLCanvasElement, x: number, y: number) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('无法获取 Canvas 上下文');
    this.ctx = ctx;
    this.x = x;
    this.y = y;
  }

  /**
   * 绘制角色
   */
  draw(deltaTime: number): void {
    // 更新动画帧
    if (this.isWalking) {
      this.frameTimer += deltaTime;
      if (this.frameTimer >= this.animationConfig.frameTime) {
        this.frameTimer = 0;
        this.currentFrame = (this.currentFrame + 1) % this.animationConfig.frames;
      }
    } else {
      this.currentFrame = 0; // 静止时显示第一帧
    }

    // 绘制角色（使用简单的几何图形代替精灵图）
    this.drawCharacterShape();
  }

  /**
   * 绘制角色形状（临时使用几何图形）
   */
  private drawCharacterShape(): void {
    const ctx = this.ctx;
    const width = this.spriteWidth * this.scale;
    const height = this.spriteHeight * this.scale;
    const centerX = this.x;
    const centerY = this.y;

    ctx.save();
    ctx.translate(centerX, centerY);

    // 根据方向旋转
    const rotations = {
      [Direction.DOWN]: 0,
      [Direction.LEFT]: -Math.PI / 2,
      [Direction.RIGHT]: Math.PI / 2,
      [Direction.UP]: Math.PI
    };
    ctx.rotate(rotations[this.direction]);

    // 身体
    ctx.fillStyle = '#4169E1';
    ctx.beginPath();
    ctx.ellipse(0, 0, width / 3, height / 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // 头部
    ctx.fillStyle = '#FFD700';
    ctx.beginPath();
    ctx.arc(0, -height / 3, width / 3, 0, Math.PI * 2);
    ctx.fill();

    // 眼睛
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(-width / 8, -height / 3, 2, 0, Math.PI * 2);
    ctx.arc(width / 8, -height / 3, 2, 0, Math.PI * 2);
    ctx.fill();

    // 行走动画 - 腿部摆动
    if (this.isWalking) {
      const legOffset = Math.sin(this.currentFrame * Math.PI / 2) * 5;
      
      // 左腿
      ctx.fillStyle = '#2E4053';
      ctx.fillRect(-width / 6, height / 4, width / 8, height / 4 + legOffset);
      
      // 右腿
      ctx.fillRect(width / 12, height / 4, width / 8, height / 4 - legOffset);
    } else {
      // 静止时的腿
      ctx.fillStyle = '#2E4053';
      ctx.fillRect(-width / 6, height / 4, width / 8, height / 4);
      ctx.fillRect(width / 12, height / 4, width / 8, height / 4);
    }

    ctx.restore();

    // 绘制名字
    ctx.fillStyle = '#FFD700';
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('玩家', centerX, centerY - height / 1.5);

    // 绘制阴影
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(centerX, centerY + height / 2, width / 2, width / 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  /**
   * 设置位置
   */
  setPosition(x: number, y: number): void {
    this.x = x;
    this.y = y;
  }

  /**
   * 获取位置
   */
  getPosition(): { x: number; y: number } {
    return { x: this.x, y: this.y };
  }

  /**
   * 设置方向
   */
  setDirection(direction: Direction): void {
    this.direction = direction;
  }

  /**
   * 根据移动向量自动设置方向
   */
  setDirectionFromMovement(dx: number, dy: number): void {
    if (Math.abs(dx) > Math.abs(dy)) {
      this.direction = dx > 0 ? Direction.RIGHT : Direction.LEFT;
    } else {
      this.direction = dy > 0 ? Direction.DOWN : Direction.UP;
    }
  }

  /**
   * 设置行走状态
   */
  setWalking(walking: boolean): void {
    this.isWalking = walking;
    if (!walking) {
      this.currentFrame = 0;
    }
  }

  /**
   * 获取碰撞盒
   */
  getBounds(): { x: number; y: number; width: number; height: number } {
    const width = this.spriteWidth * this.scale;
    const height = this.spriteHeight * this.scale;
    return {
      x: this.x - width / 2,
      y: this.y - height / 2,
      width,
      height
    };
  }
}
