import { useEffect, useRef } from 'react';
import { CharacterSpriteGenerator, CHARACTER_PRESETS } from '../utils/CharacterSpriteGenerator';

/**
 * 快速测试页面 - 验证角色是否正确显示
 */
export default function QuickTest() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 生成角色精灵图
    const generator = new CharacterSpriteGenerator(64);
    const config = CHARACTER_PRESETS.tianxuan;
    const spriteSheet = generator.generateSpriteSheet(config);

    // 显示完整的精灵图
    canvas.width = spriteSheet.width;
    canvas.height = spriteSheet.height;
    ctx.drawImage(spriteSheet, 0, 0);

    // 添加网格线
    ctx.strokeStyle = 'rgba(255, 0, 0, 0.3)';
    ctx.lineWidth = 1;
    
    for (let x = 0; x <= spriteSheet.width; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, spriteSheet.height);
      ctx.stroke();
    }
    
    for (let y = 0; y <= spriteSheet.height; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(spriteSheet.width, y);
      ctx.stroke();
    }
  }, []);

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px'
    }}>
      <h1 style={{ color: 'white', marginBottom: '20px' }}>
        🧪 角色精灵图测试
      </h1>
      <p style={{ color: 'white', marginBottom: '20px' }}>
        如果你看到一个完整的卡通角色（有头发、衣服、武器），说明角色系统正常工作
      </p>
      <div style={{
        background: 'white',
        padding: '20px',
        borderRadius: '12px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)'
      }}>
        <canvas
          ref={canvasRef}
          style={{
            imageRendering: 'pixelated',
            border: '2px solid #ccc'
          }}
        />
      </div>
      <div style={{
        marginTop: '20px',
        background: 'rgba(255, 255, 255, 0.9)',
        padding: '20px',
        borderRadius: '12px',
        maxWidth: '600px'
      }}>
        <h3>✅ 应该看到：</h3>
        <ul>
          <li>8列 x 5行的网格（红色网格线）</li>
          <li>每个格子里有一个卡通角色</li>
          <li>角色有：头部、头发、身体、腿部、武器</li>
          <li>不同行是不同方向（下、左、右、上）</li>
          <li>最后一行是攻击动画</li>
        </ul>
        <h3>❌ 如果看到：</h3>
        <ul>
          <li>空白画布 → 说明生成失败</li>
          <li>方块或圆形 → 说明使用了旧代码</li>
          <li>错误信息 → 查看浏览器控制台</li>
        </ul>
      </div>
    </div>
  );
}
