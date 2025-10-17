import { useEffect, useRef } from 'react';

/**
 * 角色形象组件 - 漫画风格渲染
 */

export enum Race {
  HUMAN = 'human',
  IMMORTAL = 'immortal',
  DEMON = 'demon',
}

export enum Gender {
  MALE = 'male',
  FEMALE = 'female',
}

interface CharacterAvatarProps {
  race: Race;
  gender: Gender;
  skinColor?: string;
  hairColor?: string;
  hairStyle?: number;
  faceStyle?: number;
  size?: number;
  showAnimation?: boolean;
}

export default function CharacterAvatar({
  race,
  gender,
  skinColor = '#FFD7A8',
  hairColor = '#2C1810',
  hairStyle = 0,
  faceStyle = 0,
  size = 200,
  showAnimation = false,
}: CharacterAvatarProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const frameRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = size;
    canvas.height = size;

    const draw = () => {
      ctx.clearRect(0, 0, size, size);
      drawCharacter(ctx, size, race, gender, skinColor, hairColor, hairStyle, faceStyle, frameRef.current);

      if (showAnimation) {
        frameRef.current = (frameRef.current + 1) % 60;
        animationRef.current = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [race, gender, skinColor, hairColor, hairStyle, faceStyle, size, showAnimation]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        border: '3px solid #FFD700',
        borderRadius: '10px',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      }}
    />
  );
}

/**
 * 绘制角色
 */
function drawCharacter(
  ctx: CanvasRenderingContext2D,
  size: number,
  race: Race,
  gender: Gender,
  skinColor: string,
  hairColor: string,
  hairStyle: number,
  faceStyle: number,
  frame: number
) {
  const centerX = size / 2;
  const centerY = size / 2;
  const scale = size / 200;

  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.scale(scale, scale);

  // 呼吸动画
  const breathe = Math.sin(frame * 0.1) * 2;

  // 身体
  drawBody(ctx, race, gender, breathe);

  // 头部
  drawHead(ctx, skinColor, breathe);

  // 头发
  drawHair(ctx, hairColor, hairStyle, gender, breathe);

  // 脸部特征
  drawFace(ctx, race, gender, faceStyle, breathe);

  // 种族特征
  drawRaceFeatures(ctx, race, breathe);

  // 装饰
  drawAccessories(ctx, race, gender, breathe);

  ctx.restore();
}

/**
 * 绘制身体
 */
function drawBody(ctx: CanvasRenderingContext2D, race: Race, gender: Gender, breathe: number) {
  // 身体颜色
  let bodyColor = '#4169E1';
  if (race === Race.IMMORTAL) bodyColor = '#9370DB';
  if (race === Race.DEMON) bodyColor = '#DC143C';

  // 身体
  ctx.fillStyle = bodyColor;
  ctx.beginPath();
  if (gender === Gender.MALE) {
    ctx.ellipse(0, 20 + breathe, 35, 45, 0, 0, Math.PI * 2);
  } else {
    ctx.ellipse(0, 20 + breathe, 32, 48, 0, 0, Math.PI * 2);
  }
  ctx.fill();

  // 描边
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 3;
  ctx.stroke();

  // 衣服细节
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-20, 10 + breathe);
  ctx.lineTo(20, 10 + breathe);
  ctx.stroke();

  // 腰带
  ctx.fillStyle = '#FFD700';
  ctx.fillRect(-35, 50 + breathe, 70, 8);
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 2;
  ctx.strokeRect(-35, 50 + breathe, 70, 8);
}

/**
 * 绘制头部
 */
function drawHead(ctx: CanvasRenderingContext2D, skinColor: string, breathe: number) {
  // 头部
  ctx.fillStyle = skinColor;
  ctx.beginPath();
  ctx.arc(0, -20 + breathe, 30, 0, Math.PI * 2);
  ctx.fill();

  // 描边
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 3;
  ctx.stroke();
}

/**
 * 绘制头发
 */
function drawHair(
  ctx: CanvasRenderingContext2D,
  hairColor: string,
  hairStyle: number,
  gender: Gender,
  breathe: number
) {
  ctx.fillStyle = hairColor;
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 2;

  switch (hairStyle) {
    case 0: // 短发
      ctx.beginPath();
      ctx.ellipse(0, -30 + breathe, 32, 20, 0, 0, Math.PI);
      ctx.fill();
      ctx.stroke();
      break;

    case 1: // 长发
      ctx.beginPath();
      ctx.ellipse(0, -25 + breathe, 32, 25, 0, 0, Math.PI);
      ctx.fill();
      ctx.stroke();

      // 两侧长发
      ctx.beginPath();
      ctx.ellipse(-25, 0 + breathe, 12, 35, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(25, 0 + breathe, 12, 35, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;

    case 2: // 马尾
      ctx.beginPath();
      ctx.ellipse(0, -30 + breathe, 32, 20, 0, 0, Math.PI);
      ctx.fill();
      ctx.stroke();

      // 马尾
      ctx.beginPath();
      ctx.ellipse(0, 20 + breathe, 15, 40, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;

    case 3: // 双马尾
      ctx.beginPath();
      ctx.ellipse(0, -30 + breathe, 32, 18, 0, 0, Math.PI);
      ctx.fill();
      ctx.stroke();

      // 左马尾
      ctx.beginPath();
      ctx.ellipse(-30, 10 + breathe, 12, 35, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 右马尾
      ctx.beginPath();
      ctx.ellipse(30, 10 + breathe, 12, 35, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
  }
}

/**
 * 绘制脸部特征
 */
function drawFace(
  ctx: CanvasRenderingContext2D,
  race: Race,
  gender: Gender,
  faceStyle: number,
  breathe: number
) {
  // 眼睛
  ctx.fillStyle = '#000';
  
  // 左眼
  ctx.beginPath();
  ctx.ellipse(-10, -25 + breathe, 4, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // 右眼
  ctx.beginPath();
  ctx.ellipse(10, -25 + breathe, 4, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // 眼睛高光
  ctx.fillStyle = '#FFF';
  ctx.beginPath();
  ctx.arc(-9, -27 + breathe, 2, 0, Math.PI * 2);
  ctx.arc(11, -27 + breathe, 2, 0, Math.PI * 2);
  ctx.fill();

  // 眉毛
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-15, -32 + breathe);
  ctx.lineTo(-5, -33 + breathe);
  ctx.moveTo(15, -32 + breathe);
  ctx.lineTo(5, -33 + breathe);
  ctx.stroke();

  // 嘴巴
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 2;
  ctx.beginPath();
  
  switch (faceStyle) {
    case 0: // 微笑
      ctx.arc(0, -15 + breathe, 8, 0, Math.PI);
      break;
    case 1: // 大笑
      ctx.arc(0, -15 + breathe, 10, 0, Math.PI);
      break;
    case 2: // 严肃
      ctx.moveTo(-8, -15 + breathe);
      ctx.lineTo(8, -15 + breathe);
      break;
  }
  ctx.stroke();

  // 腮红
  if (gender === Gender.FEMALE) {
    ctx.fillStyle = 'rgba(255, 182, 193, 0.5)';
    ctx.beginPath();
    ctx.ellipse(-18, -18 + breathe, 6, 4, 0, 0, Math.PI * 2);
    ctx.ellipse(18, -18 + breathe, 6, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * 绘制种族特征
 */
function drawRaceFeatures(ctx: CanvasRenderingContext2D, race: Race, breathe: number) {
  switch (race) {
    case Race.IMMORTAL:
      // 仙族 - 头顶光环
      ctx.strokeStyle = '#FFD700';
      ctx.lineWidth = 3;
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#FFD700';
      ctx.beginPath();
      ctx.arc(0, -55 + breathe, 25, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // 仙气
      ctx.strokeStyle = 'rgba(255, 215, 0, 0.3)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(0, -55 + breathe, 25 + i * 5, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;

    case Race.DEMON:
      // 魔族 - 恶魔角
      ctx.fillStyle = '#8B0000';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 2;

      // 左角
      ctx.beginPath();
      ctx.moveTo(-20, -40 + breathe);
      ctx.lineTo(-25, -60 + breathe);
      ctx.lineTo(-15, -55 + breathe);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 右角
      ctx.beginPath();
      ctx.moveTo(20, -40 + breathe);
      ctx.lineTo(25, -60 + breathe);
      ctx.lineTo(15, -55 + breathe);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 魔纹
      ctx.strokeStyle = '#8B0000';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-5, -10 + breathe);
      ctx.lineTo(0, -5 + breathe);
      ctx.lineTo(5, -10 + breathe);
      ctx.stroke();
      break;

    case Race.HUMAN:
      // 人族 - 无特殊特征
      break;
  }
}

/**
 * 绘制装饰
 */
function drawAccessories(ctx: CanvasRenderingContext2D, race: Race, gender: Gender, breathe: number) {
  // 项链/护身符
  ctx.strokeStyle = '#FFD700';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -5 + breathe, 8, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#FFD700';
  ctx.beginPath();
  ctx.arc(0, -5 + breathe, 5, 0, Math.PI * 2);
  ctx.fill();

  // 根据种族添加不同装饰
  if (race === Race.IMMORTAL) {
    // 仙族 - 飘带
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-40, 30 + breathe);
    ctx.bezierCurveTo(-50, 50 + breathe, -45, 70 + breathe, -40, 90 + breathe);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(40, 30 + breathe);
    ctx.bezierCurveTo(50, 50 + breathe, 45, 70 + breathe, 40, 90 + breathe);
    ctx.stroke();
  }
}

/**
 * 预设配色方案
 */
export const skinColors = {
  light: '#FFD7A8',
  medium: '#D4A574',
  tan: '#C68642',
  dark: '#8D5524',
  pale: '#FFF5E1',
};

export const hairColors = {
  black: '#2C1810',
  brown: '#5C4033',
  blonde: '#F4E4C1',
  red: '#8B2500',
  white: '#E8E8E8',
  blue: '#4169E1',
  purple: '#9370DB',
};
