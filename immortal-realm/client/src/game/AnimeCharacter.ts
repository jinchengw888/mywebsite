/**
 * 漫画风角色精灵系统 - 梦幻西游风格
 */

export enum Direction {
  DOWN = 0,      // 下（面向屏幕）
  LEFT = 1,      // 左
  RIGHT = 2,     // 右
  UP = 3,        // 上（背对屏幕）
  DOWN_LEFT = 4,
  DOWN_RIGHT = 5,
  UP_LEFT = 6,
  UP_RIGHT = 7,
}

export class AnimeCharacter {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private gridX: number;
  private gridY: number;
  private screenX: number = 0;
  private screenY: number = 0;
  private direction: Direction = Direction.DOWN;
  private isWalking: boolean = false;
  private currentFrame: number = 0;
  private frameTimer: number = 0;
  private frameTime: number = 150;
  private scale: number = 1.2;

  // 角色颜色（可自定义）
  private bodyColor: string = '#4169E1';
  private headColor: string = '#FFD700';
  private hairColor: string = '#8B4513';

  constructor(
    canvas: HTMLCanvasElement,
    gridX: number,
    gridY: number,
    colors?: { body?: string; head?: string; hair?: string }
  ) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('无法获取 Canvas 上下文');
    this.ctx = ctx;
    this.gridX = gridX;
    this.gridY = gridY;

    if (colors) {
      this.bodyColor = colors.body || this.bodyColor;
      this.headColor = colors.head || this.headColor;
      this.hairColor = colors.hair || this.hairColor;
    }
  }

  /**
   * 绘制角色
   */
  draw(deltaTime: number): void {
    // 更新动画帧
    if (this.isWalking) {
      this.frameTimer += deltaTime;
      if (this.frameTimer >= this.frameTime) {
        this.frameTimer = 0;
        this.currentFrame = (this.currentFrame + 1) % 4;
      }
    } else {
      this.currentFrame = 0;
    }

    // 绘制角色
    this.drawAnimeStyle();
  }

  /**
   * 绘制漫画风格角色
   */
  private drawAnimeStyle(): void {
    const ctx = this.ctx;
    const x = this.screenX;
    const y = this.screenY;
    const scale = this.scale;

    ctx.save();
    ctx.translate(x, y);

    // 根据方向翻转
    if (this.direction === Direction.LEFT || this.direction === Direction.UP_LEFT || this.direction === Direction.DOWN_LEFT) {
      ctx.scale(-1, 1);
    }

    // 阴影
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(0, 35 * scale, 15 * scale, 5 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // 行走动画偏移
    const walkOffset = this.isWalking ? Math.sin(this.currentFrame * Math.PI / 2) * 3 : 0;

    // 身体
    ctx.fillStyle = this.bodyColor;
    ctx.beginPath();
    ctx.ellipse(0, 10 * scale + walkOffset, 12 * scale, 18 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // 身体描边
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 腿部（行走动画）
    if (this.isWalking) {
      const legSwing = Math.sin(this.currentFrame * Math.PI / 2) * 8;
      
      // 左腿
      ctx.fillStyle = '#2E4053';
      ctx.beginPath();
      ctx.ellipse(-5 * scale, 25 * scale + legSwing, 4 * scale, 10 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 右腿
      ctx.beginPath();
      ctx.ellipse(5 * scale, 25 * scale - legSwing, 4 * scale, 10 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      // 静止的腿
      ctx.fillStyle = '#2E4053';
      ctx.fillRect(-6 * scale, 20 * scale, 5 * scale, 12 * scale);
      ctx.fillRect(1 * scale, 20 * scale, 5 * scale, 12 * scale);
      ctx.strokeRect(-6 * scale, 20 * scale, 5 * scale, 12 * scale);
      ctx.strokeRect(1 * scale, 20 * scale, 5 * scale, 12 * scale);
    }

    // 手臂（行走动画）
    if (this.isWalking) {
      const armSwing = Math.sin(this.currentFrame * Math.PI / 2) * 10;
      
      ctx.fillStyle = this.bodyColor;
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 2;

      // 左臂
      ctx.beginPath();
      ctx.moveTo(-10 * scale, 5 * scale);
      ctx.lineTo(-15 * scale, 15 * scale + armSwing);
      ctx.lineWidth = 4 * scale;
      ctx.stroke();

      // 右臂
      ctx.beginPath();
      ctx.moveTo(10 * scale, 5 * scale);
      ctx.lineTo(15 * scale, 15 * scale - armSwing);
      ctx.stroke();
    }

    // 头部
    ctx.fillStyle = this.headColor;
    ctx.beginPath();
    ctx.arc(0, -10 * scale + walkOffset, 10 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 头发
    ctx.fillStyle = this.hairColor;
    ctx.beginPath();
    ctx.ellipse(0, -15 * scale + walkOffset, 11 * scale, 8 * scale, 0, 0, Math.PI);
    ctx.fill();
    ctx.stroke();

    // 眼睛（根据方向）
    ctx.fillStyle = '#000';
    if (this.direction === Direction.DOWN || this.direction === Direction.DOWN_LEFT || this.direction === Direction.DOWN_RIGHT) {
      // 面向屏幕
      ctx.beginPath();
      ctx.arc(-4 * scale, -12 * scale + walkOffset, 2 * scale, 0, Math.PI * 2);
      ctx.arc(4 * scale, -12 * scale + walkOffset, 2 * scale, 0, Math.PI * 2);
      ctx.fill();

      // 眼睛高光
      ctx.fillStyle = '#FFF';
      ctx.beginPath();
      ctx.arc(-3 * scale, -13 * scale + walkOffset, 1 * scale, 0, Math.PI * 2);
      ctx.arc(5 * scale, -13 * scale + walkOffset, 1 * scale, 0, Math.PI * 2);
      ctx.fill();

      // 嘴巴
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, -8 * scale + walkOffset, 3 * scale, 0, Math.PI);
      ctx.stroke();
    } else if (this.direction === Direction.UP || this.direction === Direction.UP_LEFT || this.direction === Direction.UP_RIGHT) {
      // 背对屏幕
      ctx.fillStyle = this.hairColor;
      ctx.beginPath();
      ctx.ellipse(0, -10 * scale + walkOffset, 9 * scale, 6 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // 侧面
      ctx.beginPath();
      ctx.arc(2 * scale, -12 * scale + walkOffset, 2 * scale, 0, Math.PI * 2);
      ctx.fill();
    }

    // 装饰（帽子/头饰）
    ctx.fillStyle = '#FF6B6B';
    ctx.beginPath();
    ctx.arc(0, -20 * scale + walkOffset, 4 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();

    // 名字标签
    ctx.fillStyle = '#FFD700';
    ctx.font = 'bold 12px Arial';
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 3;
    ctx.strokeText('玩家', x, y - 35);
    ctx.fillText('玩家', x, y - 35);
  }

  /**
   * 设置网格位置
   */
  setGridPosition(gridX: number, gridY: number): void {
    this.gridX = gridX;
    this.gridY = gridY;
  }

  /**
   * 设置屏幕位置
   */
  setScreenPosition(x: number, y: number): void {
    this.screenX = x;
    this.screenY = y;
  }

  /**
   * 获取网格位置
   */
  getGridPosition(): { x: number; y: number } {
    return { x: this.gridX, y: this.gridY };
  }

  /**
   * 获取屏幕位置
   */
  getScreenPosition(): { x: number; y: number } {
    return { x: this.screenX, y: this.screenY };
  }

  /**
   * 设置方向
   */
  setDirection(direction: Direction): void {
    this.direction = direction;
  }

  /**
   * 根据移动向量设置方向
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
   * 设置角色颜色
   */
  setColors(colors: { body?: string; head?: string; hair?: string }): void {
    if (colors.body) this.bodyColor = colors.body;
    if (colors.head) this.headColor = colors.head;
    if (colors.hair) this.hairColor = colors.hair;
  }
}
