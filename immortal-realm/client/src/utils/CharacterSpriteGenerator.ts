/**
 * 角色精灵生成器 - 梦幻西游风格
 * 生成2D动画角色的精灵图
 */

export interface SpriteFrame {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface AnimationConfig {
  name: string;
  frames: SpriteFrame[];
  frameRate: number; // 帧率（FPS）
  loop: boolean;
}

export type AnimationState = 'idle' | 'walk' | 'attack';
export type Direction = 'down' | 'left' | 'right' | 'up';

/**
 * 在Canvas上绘制梦幻西游风格的角色
 */
export class CharacterSpriteGenerator {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private frameSize: number;

  constructor(frameSize: number = 64) {
    this.frameSize = frameSize;
    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d')!;
  }

  /**
   * 生成完整的精灵图（包含所有动画帧）
   */
  generateSpriteSheet(characterConfig: CharacterConfig): HTMLCanvasElement {
    // 精灵图布局：
    // 行1: 向下待机(4帧) + 向下行走(4帧)
    // 行2: 向左待机(4帧) + 向左行走(4帧)
    // 行3: 向右待机(4帧) + 向右行走(4帧)
    // 行4: 向上待机(4帧) + 向上行走(4帧)
    // 行5: 攻击动画(8帧，4个方向各2帧)

    const cols = 8; // 每行8帧
    const rows = 5; // 5行
    
    this.canvas.width = this.frameSize * cols;
    this.canvas.height = this.frameSize * rows;

    // 清空画布
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // 绘制各个方向的动画帧
    this.drawIdleFrames(characterConfig, 'down', 0, 0);
    this.drawWalkFrames(characterConfig, 'down', 0, 4);
    
    this.drawIdleFrames(characterConfig, 'left', 1, 0);
    this.drawWalkFrames(characterConfig, 'left', 1, 4);
    
    this.drawIdleFrames(characterConfig, 'right', 2, 0);
    this.drawWalkFrames(characterConfig, 'right', 2, 4);
    
    this.drawIdleFrames(characterConfig, 'up', 3, 0);
    this.drawWalkFrames(characterConfig, 'up', 3, 4);
    
    this.drawAttackFrames(characterConfig, 4, 0);

    return this.canvas;
  }

  /**
   * 绘制待机动画帧
   */
  private drawIdleFrames(config: CharacterConfig, direction: Direction, row: number, startCol: number) {
    for (let i = 0; i < 4; i++) {
      const x = (startCol + i) * this.frameSize;
      const y = row * this.frameSize;
      
      this.ctx.save();
      this.ctx.translate(x + this.frameSize / 2, y + this.frameSize / 2);
      
      // 轻微的呼吸动画效果
      const breathScale = 1 + Math.sin(i * Math.PI / 2) * 0.02;
      this.ctx.scale(breathScale, breathScale);
      
      this.drawCharacter(config, direction, 0, 0);
      this.ctx.restore();
    }
  }

  /**
   * 绘制行走动画帧
   */
  private drawWalkFrames(config: CharacterConfig, direction: Direction, row: number, startCol: number) {
    for (let i = 0; i < 4; i++) {
      const x = (startCol + i) * this.frameSize;
      const y = row * this.frameSize;
      
      this.ctx.save();
      this.ctx.translate(x + this.frameSize / 2, y + this.frameSize / 2);
      
      // 行走时的上下浮动
      const bobOffset = Math.sin(i * Math.PI / 2) * 2;
      this.ctx.translate(0, bobOffset);
      
      // 腿部动画偏移
      const legOffset = (i % 2 === 0) ? -1 : 1;
      
      this.drawCharacter(config, direction, legOffset, i);
      this.ctx.restore();
    }
  }

  /**
   * 绘制攻击动画帧
   */
  private drawAttackFrames(config: CharacterConfig, row: number, startCol: number) {
    const directions: Direction[] = ['down', 'left', 'right', 'up'];
    
    directions.forEach((direction, dirIndex) => {
      for (let i = 0; i < 2; i++) {
        const x = (startCol + dirIndex * 2 + i) * this.frameSize;
        const y = row * this.frameSize;
        
        this.ctx.save();
        this.ctx.translate(x + this.frameSize / 2, y + this.frameSize / 2);
        
        // 攻击时的前倾效果
        const attackLean = i === 0 ? 0 : 3;
        const attackAngle = i === 0 ? 0 : 0.1;
        
        this.ctx.rotate(attackAngle * (direction === 'left' ? -1 : 1));
        this.ctx.translate(attackLean * (direction === 'right' ? 1 : direction === 'left' ? -1 : 0), 
                          attackLean * (direction === 'down' ? 1 : direction === 'up' ? -1 : 0));
        
        this.drawCharacter(config, direction, 0, i, true);
        this.ctx.restore();
      }
    });
  }

  /**
   * 绘制单个角色帧（梦幻西游风格）
   */
  private drawCharacter(
    config: CharacterConfig, 
    direction: Direction, 
    legOffset: number = 0,
    frame: number = 0,
    isAttacking: boolean = false
  ) {
    const size = this.frameSize;
    const scale = 0.8; // 角色占帧的比例
    const baseSize = size * scale;

    // 角色中心点
    const cx = 0;
    const cy = 0;

    // 根据方向调整角色朝向
    let flipX = 1;
    if (direction === 'left') {
      flipX = -1;
    }

    this.ctx.scale(flipX, 1);

    // 1. 绘制阴影
    this.drawShadow(cx, cy + baseSize * 0.4);

    // 2. 绘制身体
    this.drawBody(config, cx, cy, baseSize);

    // 3. 绘制腿部（行走动画）
    this.drawLegs(config, cx, cy, baseSize, legOffset, direction);

    // 4. 绘制头部
    this.drawHead(config, cx, cy - baseSize * 0.25, baseSize);

    // 5. 绘制头发
    this.drawHair(config, cx, cy - baseSize * 0.35, baseSize, direction);

    // 6. 绘制武器（攻击时）
    if (isAttacking) {
      this.drawWeapon(config, cx, cy, baseSize, frame, direction);
    }

    // 7. 绘制装饰（门派标志等）
    this.drawAccessories(config, cx, cy, baseSize);
  }

  private drawShadow(x: number, y: number) {
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    this.ctx.beginPath();
    this.ctx.ellipse(x, y, 12, 6, 0, 0, Math.PI * 2);
    this.ctx.fill();
  }

  private drawBody(config: CharacterConfig, x: number, y: number, size: number) {
    const bodyWidth = size * 0.4;
    const bodyHeight = size * 0.5;

    // 身体轮廓
    this.ctx.fillStyle = config.clothColor;
    this.ctx.strokeStyle = config.outlineColor;
    this.ctx.lineWidth = 2;

    this.ctx.beginPath();
    this.ctx.ellipse(x, y, bodyWidth / 2, bodyHeight / 2, 0, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.stroke();

    // 衣服细节
    this.ctx.strokeStyle = config.accentColor;
    this.ctx.lineWidth = 1.5;
    this.ctx.beginPath();
    this.ctx.moveTo(x - bodyWidth / 4, y - bodyHeight / 4);
    this.ctx.lineTo(x - bodyWidth / 4, y + bodyHeight / 4);
    this.ctx.moveTo(x + bodyWidth / 4, y - bodyHeight / 4);
    this.ctx.lineTo(x + bodyWidth / 4, y + bodyHeight / 4);
    this.ctx.stroke();
  }

  private drawLegs(config: CharacterConfig, x: number, y: number, size: number, offset: number, direction: Direction) {
    const legWidth = size * 0.12;
    const legHeight = size * 0.3;
    const legSpacing = size * 0.15;

    this.ctx.fillStyle = config.pantsColor;
    this.ctx.strokeStyle = config.outlineColor;
    this.ctx.lineWidth = 2;

    // 左腿
    this.ctx.beginPath();
    this.ctx.roundRect(
      x - legSpacing - legWidth / 2 + offset,
      y + size * 0.15,
      legWidth,
      legHeight,
      [4, 4, 8, 8]
    );
    this.ctx.fill();
    this.ctx.stroke();

    // 右腿
    this.ctx.beginPath();
    this.ctx.roundRect(
      x + legSpacing - legWidth / 2 - offset,
      y + size * 0.15,
      legWidth,
      legHeight,
      [4, 4, 8, 8]
    );
    this.ctx.fill();
    this.ctx.stroke();
  }

  private drawHead(config: CharacterConfig, x: number, y: number, size: number) {
    const headRadius = size * 0.22;

    // 头部
    this.ctx.fillStyle = config.skinColor;
    this.ctx.strokeStyle = config.outlineColor;
    this.ctx.lineWidth = 2;

    this.ctx.beginPath();
    this.ctx.arc(x, y, headRadius, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.stroke();

    // 眼睛
    this.ctx.fillStyle = '#2c3e50';
    this.ctx.beginPath();
    this.ctx.arc(x - headRadius * 0.3, y - headRadius * 0.1, headRadius * 0.15, 0, Math.PI * 2);
    this.ctx.arc(x + headRadius * 0.3, y - headRadius * 0.1, headRadius * 0.15, 0, Math.PI * 2);
    this.ctx.fill();

    // 眼睛高光
    this.ctx.fillStyle = 'white';
    this.ctx.beginPath();
    this.ctx.arc(x - headRadius * 0.25, y - headRadius * 0.15, headRadius * 0.08, 0, Math.PI * 2);
    this.ctx.arc(x + headRadius * 0.35, y - headRadius * 0.15, headRadius * 0.08, 0, Math.PI * 2);
    this.ctx.fill();

    // 嘴巴
    this.ctx.strokeStyle = '#e74c3c';
    this.ctx.lineWidth = 1.5;
    this.ctx.beginPath();
    this.ctx.arc(x, y + headRadius * 0.2, headRadius * 0.3, 0.2, Math.PI - 0.2);
    this.ctx.stroke();
  }

  private drawHair(config: CharacterConfig, x: number, y: number, size: number, direction: Direction) {
    const headRadius = size * 0.22;

    this.ctx.fillStyle = config.hairColor;
    this.ctx.strokeStyle = config.outlineColor;
    this.ctx.lineWidth = 2;

    // 头发主体
    this.ctx.beginPath();
    this.ctx.moveTo(x - headRadius, y);
    this.ctx.quadraticCurveTo(x - headRadius * 1.2, y - headRadius * 1.2, x, y - headRadius * 1.3);
    this.ctx.quadraticCurveTo(x + headRadius * 1.2, y - headRadius * 1.2, x + headRadius, y);
    this.ctx.fill();
    this.ctx.stroke();

    // 刘海
    for (let i = -1; i <= 1; i++) {
      this.ctx.beginPath();
      this.ctx.moveTo(x + i * headRadius * 0.4, y - headRadius * 0.8);
      this.ctx.quadraticCurveTo(
        x + i * headRadius * 0.5,
        y - headRadius * 0.3,
        x + i * headRadius * 0.3,
        y
      );
      this.ctx.stroke();
    }
  }

  private drawWeapon(config: CharacterConfig, x: number, y: number, size: number, frame: number, direction: Direction) {
    const weaponLength = size * 0.5;
    const weaponWidth = size * 0.08;

    this.ctx.save();

    // 武器位置和角度
    let weaponX = x + size * 0.3;
    let weaponY = y;
    let weaponAngle = frame === 0 ? -0.3 : 0.5;

    if (direction === 'up') {
      weaponY = y - size * 0.3;
      weaponAngle = frame === 0 ? -0.5 : 0.3;
    } else if (direction === 'down') {
      weaponY = y + size * 0.1;
    }

    this.ctx.translate(weaponX, weaponY);
    this.ctx.rotate(weaponAngle);

    // 剑柄
    this.ctx.fillStyle = '#8b4513';
    this.ctx.fillRect(-weaponWidth / 2, 0, weaponWidth, weaponLength * 0.3);

    // 剑刃
    this.ctx.fillStyle = '#c0c0c0';
    this.ctx.strokeStyle = '#ffffff';
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    this.ctx.moveTo(0, 0);
    this.ctx.lineTo(-weaponWidth, weaponLength * 0.3);
    this.ctx.lineTo(0, weaponLength);
    this.ctx.lineTo(weaponWidth, weaponLength * 0.3);
    this.ctx.closePath();
    this.ctx.fill();
    this.ctx.stroke();

    // 剑刃光泽
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    this.ctx.moveTo(-weaponWidth * 0.3, weaponLength * 0.4);
    this.ctx.lineTo(0, weaponLength * 0.8);
    this.ctx.stroke();

    this.ctx.restore();
  }

  private drawAccessories(config: CharacterConfig, x: number, y: number, size: number) {
    // 门派徽章
    const badgeSize = size * 0.15;
    const badgeY = y - size * 0.1;

    this.ctx.fillStyle = config.accentColor;
    this.ctx.strokeStyle = config.outlineColor;
    this.ctx.lineWidth = 1.5;

    this.ctx.beginPath();
    this.ctx.arc(x, badgeY, badgeSize, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.stroke();

    // 门派符号
    this.ctx.fillStyle = 'white';
    this.ctx.font = `bold ${badgeSize * 1.2}px Arial`;
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(config.sectIcon, x, badgeY);
  }

  /**
   * 导出为PNG图片
   */
  exportAsPNG(): string {
    return this.canvas.toDataURL('image/png');
  }

  /**
   * 导出为Blob（用于下载）
   */
  async exportAsBlob(): Promise<Blob> {
    return new Promise((resolve) => {
      this.canvas.toBlob((blob) => {
        resolve(blob!);
      }, 'image/png');
    });
  }
}

/**
 * 角色配置接口
 */
export interface CharacterConfig {
  skinColor: string;      // 皮肤颜色
  hairColor: string;      // 头发颜色
  clothColor: string;     // 衣服颜色
  pantsColor: string;     // 裤子颜色
  accentColor: string;    // 强调色（装饰）
  outlineColor: string;   // 轮廓颜色
  sectIcon: string;       // 门派图标（emoji或文字）
}

/**
 * 预设角色配置
 */
export const CHARACTER_PRESETS: Record<string, CharacterConfig> = {
  tianxuan: {
    skinColor: '#ffd5b4',
    hairColor: '#2c3e50',
    clothColor: '#667eea',
    pantsColor: '#4a5568',
    accentColor: '#f39c12',
    outlineColor: '#1a202c',
    sectIcon: '⚡'
  },
  jianxin: {
    skinColor: '#ffd5b4',
    hairColor: '#8b4513',
    clothColor: '#e74c3c',
    pantsColor: '#2c3e50',
    accentColor: '#ecf0f1',
    outlineColor: '#1a202c',
    sectIcon: '⚔️'
  },
  lingyin: {
    skinColor: '#f5cba7',
    hairColor: '#f39c12',
    clothColor: '#3498db',
    pantsColor: '#ecf0f1',
    accentColor: '#9b59b6',
    outlineColor: '#1a202c',
    sectIcon: '🎵'
  },
  youming: {
    skinColor: '#fadbd8',
    hairColor: '#8e44ad',
    clothColor: '#2c3e50',
    pantsColor: '#34495e',
    accentColor: '#e74c3c',
    outlineColor: '#1a202c',
    sectIcon: '🌙'
  }
};
