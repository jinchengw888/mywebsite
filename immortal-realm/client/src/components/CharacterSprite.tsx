import { useEffect, useRef, useState } from 'react';
import { 
  CharacterSpriteGenerator, 
  CHARACTER_PRESETS,
  AnimationState,
  Direction 
} from '../utils/CharacterSpriteGenerator';
import { AnimationController } from '../utils/AnimationController';

interface CharacterSpriteProps {
  sect: string;
  animation?: AnimationState;
  direction?: Direction;
  scale?: number;
  onSpriteReady?: (controller: AnimationController) => void;
}

/**
 * 角色精灵组件
 * 显示动画角色
 */
export default function CharacterSprite({
  sect,
  animation = 'idle',
  direction = 'down',
  scale = 1,
  onSpriteReady
}: CharacterSpriteProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controllerRef = useRef<AnimationController | null>(null);
  const animationFrameRef = useRef<number>();
  const lastTimeRef = useRef<number>(0);

  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 生成精灵图
    const config = CHARACTER_PRESETS[sect] || CHARACTER_PRESETS.tianxuan;
    const generator = new CharacterSpriteGenerator(64);
    const spriteSheet = generator.generateSpriteSheet(config);

    // 创建动画控制器
    const controller = new AnimationController(spriteSheet, 64);
    controller.play(animation, direction);
    controllerRef.current = controller;

    setIsReady(true);
    onSpriteReady?.(controller);

    // 动画循环
    const animate = (currentTime: number) => {
      if (!lastTimeRef.current) {
        lastTimeRef.current = currentTime;
      }

      const deltaTime = currentTime - lastTimeRef.current;
      lastTimeRef.current = currentTime;

      // 更新动画
      controller.update(deltaTime);

      // 清空画布
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 渲染角色
      controller.render(ctx, canvas.width / 2, canvas.height, scale);

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [sect, scale]);

  // 更新动画状态
  useEffect(() => {
    if (controllerRef.current && isReady) {
      controllerRef.current.play(animation, direction);
    }
  }, [animation, direction, isReady]);

  return (
    <canvas
      ref={canvasRef}
      width={64 * scale}
      height={64 * scale}
      style={{
        imageRendering: 'pixelated',
        width: `${64 * scale}px`,
        height: `${64 * scale}px`
      }}
    />
  );
}
