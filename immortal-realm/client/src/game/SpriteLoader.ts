/**
 * 精灵图加载器 - 支持精灵表和单独图片
 */

export interface SpriteSheet {
  image: HTMLImageElement;
  frameWidth: number;
  frameHeight: number;
  frames: number;
  loaded: boolean;
}

export class SpriteLoader {
  private sprites: Map<string, HTMLImageElement> = new Map();
  private spriteSheets: Map<string, SpriteSheet> = new Map();
  private loadingPromises: Map<string, Promise<void>> = new Map();

  /**
   * 加载单个图片
   */
  async loadSprite(name: string, url: string): Promise<HTMLImageElement> {
    // 如果已经加载，直接返回
    if (this.sprites.has(name)) {
      return this.sprites.get(name)!;
    }

    // 如果正在加载，等待加载完成
    if (this.loadingPromises.has(name)) {
      await this.loadingPromises.get(name);
      return this.sprites.get(name)!;
    }

    // 开始加载
    const promise = new Promise<void>((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        this.sprites.set(name, img);
        this.loadingPromises.delete(name);
        resolve();
      };
      img.onerror = () => {
        this.loadingPromises.delete(name);
        reject(new Error(`Failed to load sprite: ${url}`));
      };
      img.src = url;
    });

    this.loadingPromises.set(name, promise);
    await promise;
    return this.sprites.get(name)!;
  }

  /**
   * 加载精灵表
   */
  async loadSpriteSheet(
    name: string,
    url: string,
    frameWidth: number,
    frameHeight: number,
    frames: number
  ): Promise<SpriteSheet> {
    // 如果已经加载，直接返回
    if (this.spriteSheets.has(name)) {
      return this.spriteSheets.get(name)!;
    }

    const img = await this.loadSprite(name, url);
    const sheet: SpriteSheet = {
      image: img,
      frameWidth,
      frameHeight,
      frames,
      loaded: true,
    };

    this.spriteSheets.set(name, sheet);
    return sheet;
  }

  /**
   * 获取精灵图
   */
  getSprite(name: string): HTMLImageElement | null {
    return this.sprites.get(name) || null;
  }

  /**
   * 获取精灵表
   */
  getSpriteSheet(name: string): SpriteSheet | null {
    return this.spriteSheets.get(name) || null;
  }

  /**
   * 绘制精灵表的某一帧
   */
  drawSpriteFrame(
    ctx: CanvasRenderingContext2D,
    sheetName: string,
    frameIndex: number,
    x: number,
    y: number,
    scale: number = 1
  ): void {
    const sheet = this.spriteSheets.get(sheetName);
    if (!sheet || !sheet.loaded) return;

    const col = frameIndex % Math.floor(sheet.image.width / sheet.frameWidth);
    const row = Math.floor(frameIndex / Math.floor(sheet.image.width / sheet.frameWidth));

    const sx = col * sheet.frameWidth;
    const sy = row * sheet.frameHeight;

    ctx.drawImage(
      sheet.image,
      sx,
      sy,
      sheet.frameWidth,
      sheet.frameHeight,
      x - (sheet.frameWidth * scale) / 2,
      y - (sheet.frameHeight * scale) / 2,
      sheet.frameWidth * scale,
      sheet.frameHeight * scale
    );
  }

  /**
   * 生成程序化精灵图（用于演示）
   */
  generateProceduralSprite(name: string, width: number, height: number): HTMLImageElement {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;

    // 绘制简单的角色轮廓
    ctx.fillStyle = '#4169E1';
    ctx.fillRect(width * 0.3, height * 0.4, width * 0.4, height * 0.5);
    
    ctx.fillStyle = '#FFD700';
    ctx.beginPath();
    ctx.arc(width / 2, height * 0.3, width * 0.2, 0, Math.PI * 2);
    ctx.fill();

    const img = new Image();
    img.src = canvas.toDataURL();
    this.sprites.set(name, img);
    return img;
  }

  /**
   * 清除所有资源
   */
  clear(): void {
    this.sprites.clear();
    this.spriteSheets.clear();
    this.loadingPromises.clear();
  }
}

// 全局精灵加载器实例
export const spriteLoader = new SpriteLoader();
