/**
 * 动画控制器
 * 管理角色动画状态和帧切换
 */

import { AnimationState, Direction, SpriteFrame } from './CharacterSpriteGenerator';

export interface AnimationDefinition {
  name: string;
  startFrame: number;
  frameCount: number;
  frameRate: number;
  loop: boolean;
}

export class AnimationController {
  private spriteSheet: HTMLImageElement | HTMLCanvasElement;
  private frameSize: number;
  private currentAnimation: AnimationState;
  private currentDirection: Direction;
  private currentFrame: number;
  private frameTime: number;
  private elapsedTime: number;
  private isPlaying: boolean;

  // 动画定义
  private animations: Map<string, AnimationDefinition>;

  constructor(spriteSheet: HTMLImageElement | HTMLCanvasElement, frameSize: number = 64) {
    this.spriteSheet = spriteSheet;
    this.frameSize = frameSize;
    this.currentAnimation = 'idle';
    this.currentDirection = 'down';
    this.currentFrame = 0;
    this.frameTime = 0;
    this.elapsedTime = 0;
    this.isPlaying = true;

    this.animations = new Map();
    this.initializeAnimations();
  }

  /**
   * 初始化动画定义
   */
  private initializeAnimations() {
    // 精灵图布局：
    // 行0: 向下待机(4帧) + 向下行走(4帧)
    // 行1: 向左待机(4帧) + 向左行走(4帧)
    // 行2: 向右待机(4帧) + 向右行走(4帧)
    // 行3: 向上待机(4帧) + 向上行走(4帧)
    // 行4: 攻击动画(8帧)

    const directions: Direction[] = ['down', 'left', 'right', 'up'];

    directions.forEach((dir, index) => {
      // 待机动画
      this.animations.set(`idle-${dir}`, {
        name: `idle-${dir}`,
        startFrame: index * 8, // 每行8帧
        frameCount: 4,
        frameRate: 4, // 4 FPS
        loop: true
      });

      // 行走动画
      this.animations.set(`walk-${dir}`, {
        name: `walk-${dir}`,
        startFrame: index * 8 + 4, // 待机后的4帧
        frameCount: 4,
        frameRate: 8, // 8 FPS
        loop: true
      });
    });

    // 攻击动画（4个方向各2帧）
    directions.forEach((dir, index) => {
      this.animations.set(`attack-${dir}`, {
        name: `attack-${dir}`,
        startFrame: 32 + index * 2, // 第5行开始
        frameCount: 2,
        frameRate: 10, // 10 FPS
        loop: false
      });
    });
  }

  /**
   * 更新动画（每帧调用）
   */
  update(deltaTime: number) {
    if (!this.isPlaying) return;

    const animKey = `${this.currentAnimation}-${this.currentDirection}`;
    const anim = this.animations.get(animKey);
    
    if (!anim) return;

    this.elapsedTime += deltaTime;
    this.frameTime = 1000 / anim.frameRate; // 毫秒

    if (this.elapsedTime >= this.frameTime) {
      this.elapsedTime -= this.frameTime;
      this.currentFrame++;

      if (this.currentFrame >= anim.frameCount) {
        if (anim.loop) {
          this.currentFrame = 0;
        } else {
          this.currentFrame = anim.frameCount - 1;
          this.isPlaying = false;
          // 攻击结束后返回待机
          if (this.currentAnimation === 'attack') {
            this.play('idle', this.currentDirection);
          }
        }
      }
    }
  }

  /**
   * 播放指定动画
   */
  play(animation: AnimationState, direction?: Direction) {
    const newDirection = direction || this.currentDirection;
    const animKey = `${animation}-${newDirection}`;

    // 如果是相同动画，不重置
    if (animation === this.currentAnimation && newDirection === this.currentDirection) {
      return;
    }

    this.currentAnimation = animation;
    this.currentDirection = newDirection;
    this.currentFrame = 0;
    this.elapsedTime = 0;
    this.isPlaying = true;
  }

  /**
   * 停止动画
   */
  stop() {
    this.isPlaying = false;
  }

  /**
   * 恢复动画
   */
  resume() {
    this.isPlaying = true;
  }

  /**
   * 获取当前帧的精灵位置
   */
  getCurrentFrame(): SpriteFrame {
    const animKey = `${this.currentAnimation}-${this.currentDirection}`;
    const anim = this.animations.get(animKey);

    if (!anim) {
      return { x: 0, y: 0, width: this.frameSize, height: this.frameSize };
    }

    const frameIndex = anim.startFrame + this.currentFrame;
    const col = frameIndex % 8; // 每行8帧
    const row = Math.floor(frameIndex / 8);

    return {
      x: col * this.frameSize,
      y: row * this.frameSize,
      width: this.frameSize,
      height: this.frameSize
    };
  }

  /**
   * 在Canvas上渲染当前帧
   */
  render(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number = 1) {
    const frame = this.getCurrentFrame();

    ctx.save();
    
    // 设置锚点为底部中心
    const anchorX = x;
    const anchorY = y;
    const renderWidth = this.frameSize * scale;
    const renderHeight = this.frameSize * scale;

    ctx.drawImage(
      this.spriteSheet,
      frame.x, frame.y, frame.width, frame.height,
      anchorX - renderWidth / 2, anchorY - renderHeight,
      renderWidth, renderHeight
    );

    ctx.restore();
  }

  /**
   * 获取当前动画状态
   */
  getState(): { animation: AnimationState; direction: Direction; frame: number } {
    return {
      animation: this.currentAnimation,
      direction: this.currentDirection,
      frame: this.currentFrame
    };
  }

  /**
   * 设置方向
   */
  setDirection(direction: Direction) {
    if (direction !== this.currentDirection) {
      this.play(this.currentAnimation, direction);
    }
  }

  /**
   * 获取精灵图
   */
  getSpriteSheet(): HTMLImageElement | HTMLCanvasElement {
    return this.spriteSheet;
  }
}
