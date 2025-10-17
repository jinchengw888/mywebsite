import { useEffect, useRef } from 'react';
import * as PIXI from 'pixi.js';

interface WeaponAttachmentProps {
  weaponType: 'sword' | 'spear' | 'staff' | 'blade';
  characterSprite: PIXI.Sprite;
  isAttacking?: boolean;
  attackFrame?: number;
}

/**
 * 武器挂点系统
 * 根据武器类型和角色动画帧更新武器位置
 */
export function WeaponAttachment({
  weaponType,
  characterSprite,
  isAttacking = false,
  attackFrame = 0,
}: WeaponAttachmentProps) {
  const weaponRef = useRef<PIXI.Sprite | null>(null);

  useEffect(() => {
    if (!characterSprite) return;

    // 创建武器精灵
    const weaponSprite = PIXI.Sprite.from(`/assets/weapons/${weaponType}.svg`);
    weaponSprite.anchor.set(0.5);
    
    // 添加到角色容器
    characterSprite.parent?.addChild(weaponSprite);
    weaponRef.current = weaponSprite;

    return () => {
      weaponSprite.destroy();
    };
  }, [weaponType, characterSprite]);

  useEffect(() => {
    if (!weaponRef.current || !characterSprite) return;

    const weapon = weaponRef.current;
    
    // 获取武器挂点配置
    const socketConfig = getWeaponSocket(weaponType, isAttacking, attackFrame);
    
    // 更新武器位置
    weapon.x = characterSprite.x + socketConfig.x;
    weapon.y = characterSprite.y + socketConfig.y;
    weapon.rotation = socketConfig.rotation * (Math.PI / 180);
    weapon.scale.set(socketConfig.scale || 1);

  }, [weaponType, isAttacking, attackFrame, characterSprite]);

  return null;
}

/**
 * 获取武器挂点配置
 */
function getWeaponSocket(
  weaponType: string,
  isAttacking: boolean,
  attackFrame: number
): {
  x: number;
  y: number;
  rotation: number;
  scale?: number;
} {
  const baseConfig = {
    sword: { x: 10, y: -20, rotation: -45 },
    spear: { x: 15, y: -25, rotation: -30 },
    staff: { x: 8, y: -30, rotation: -60 },
    blade: { x: 12, y: -18, rotation: -50 },
  };

  const config = baseConfig[weaponType as keyof typeof baseConfig] || baseConfig.sword;

  if (isAttacking) {
    // 攻击动画中的挂点变化
    const attackOffset = Math.sin(attackFrame * 0.5) * 20;
    const rotationOffset = Math.sin(attackFrame * 0.5) * 45;

    return {
      x: config.x + attackOffset,
      y: config.y,
      rotation: config.rotation + rotationOffset,
      scale: 1 + Math.sin(attackFrame * 0.5) * 0.2,
    };
  }

  return config;
}

/**
 * 播放攻击特效
 */
export function playAttackEffect(
  app: PIXI.Application,
  weaponType: string,
  targetX: number,
  targetY: number
) {
  const effectType = {
    sword: 'slash',
    spear: 'thrust',
    staff: 'magic',
    blade: 'sweep',
  }[weaponType] || 'slash';

  const effectSprite = PIXI.Sprite.from(`/assets/effects/${effectType}_trail.svg`);
  effectSprite.anchor.set(0.5);
  effectSprite.x = targetX;
  effectSprite.y = targetY;
  effectSprite.alpha = 0.8;

  app.stage.addChild(effectSprite);

  // 特效动画
  let frame = 0;
  const animate = () => {
    frame++;
    effectSprite.rotation += 0.2;
    effectSprite.alpha -= 0.05;
    effectSprite.scale.set(1 + frame * 0.1);

    if (effectSprite.alpha <= 0) {
      effectSprite.destroy();
    } else {
      requestAnimationFrame(animate);
    }
  };

  animate();
}
