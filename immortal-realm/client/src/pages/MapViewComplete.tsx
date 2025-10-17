import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './MapView.css';

interface Position {
  x: number;
  y: number;
}

export default function MapView() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [character, setCharacter] = useState<Position>({ x: 400, y: 300 });
  const [targetPos, setTargetPos] = useState<Position | null>(null);
  const [isMoving, setIsMoving] = useState(false);
  const animationRef = useRef<number>();
  const navigate = useNavigate();

  // 地图数据
  const mapWidth = 800;
  const mapHeight = 600;
  const tileSize = 40;

  // 障碍物（简单示例）
  const obstacles = [
    { x: 200, y: 200, width: 100, height: 100 },
    { x: 500, y: 300, width: 80, height: 80 },
  ];

  // 传送点
  const portals = [
    { x: 100, y: 100, label: '主城', target: 'main_city' },
    { x: 700, y: 100, label: '野外', target: 'wild' },
    { x: 100, y: 500, label: '副本', target: 'dungeon' },
  ];

  // 绘制地图
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      // 清空画布
      ctx.fillStyle = '#2a4858';
      ctx.fillRect(0, 0, mapWidth, mapHeight);

      // 绘制网格
      ctx.strokeStyle = '#3a5868';
      ctx.lineWidth = 1;
      for (let x = 0; x <= mapWidth; x += tileSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, mapHeight);
        ctx.stroke();
      }
      for (let y = 0; y <= mapHeight; y += tileSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(mapWidth, y);
        ctx.stroke();
      }

      // 绘制障碍物
      ctx.fillStyle = '#8B4513';
      obstacles.forEach(obs => {
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
        ctx.strokeStyle = '#654321';
        ctx.lineWidth = 2;
        ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);
      });

      // 绘制传送点
      portals.forEach(portal => {
        // 传送点圆圈
        ctx.fillStyle = 'rgba(0, 255, 0, 0.3)';
        ctx.beginPath();
        ctx.arc(portal.x, portal.y, 30, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.strokeStyle = '#00ff00';
        ctx.lineWidth = 3;
        ctx.stroke();

        // 标签
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(portal.label, portal.x, portal.y - 40);
      });

      // 绘制角色
      ctx.fillStyle = '#4169E1';
      ctx.beginPath();
      ctx.arc(character.x, character.y, 15, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.strokeStyle = '#FFD700';
      ctx.lineWidth = 3;
      ctx.stroke();

      // 角色名字
      ctx.fillStyle = '#FFD700';
      ctx.font = 'bold 12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('玩家', character.x, character.y - 25);

      // 绘制目标点
      if (targetPos) {
        ctx.strokeStyle = '#ff0000';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(targetPos.x, targetPos.y, 10, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    };

    draw();
  }, [character, targetPos]);

  // 移动逻辑
  useEffect(() => {
    if (!targetPos || !isMoving) return;

    const speed = 3;
    
    const move = () => {
      setCharacter(prev => {
        const dx = targetPos.x - prev.x;
        const dy = targetPos.y - prev.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < speed) {
          setIsMoving(false);
          setTargetPos(null);
          return targetPos;
        }

        return {
          x: prev.x + (dx / distance) * speed,
          y: prev.y + (dy / distance) * speed,
        };
      });

      animationRef.current = requestAnimationFrame(move);
    };

    animationRef.current = requestAnimationFrame(move);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [targetPos, isMoving]);

  // 鼠标点击移动
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // 检查是否点击传送点
    for (const portal of portals) {
      const distance = Math.sqrt(
        Math.pow(x - portal.x, 2) + Math.pow(y - portal.y, 2)
      );
      if (distance < 30) {
        alert(`传送到: ${portal.label}`);
        return;
      }
    }

    // 检查是否点击障碍物
    const clickedObstacle = obstacles.some(obs => 
      x >= obs.x && x <= obs.x + obs.width &&
      y >= obs.y && y <= obs.y + obs.height
    );

    if (clickedObstacle) {
      alert('无法移动到障碍物上！');
      return;
    }

    // 设置目标位置
    setTargetPos({ x, y });
    setIsMoving(true);
  };

  return (
    <div className="map-view">
      <div className="map-container" style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center',
        padding: '20px',
      }}>
        <canvas
          ref={canvasRef}
          width={mapWidth}
          height={mapHeight}
          onClick={handleCanvasClick}
          style={{
            border: '3px solid #FFD700',
            borderRadius: '10px',
            cursor: 'pointer',
            boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
          }}
        />
      </div>

      <div className="map-ui">
        <div className="map-info" style={{
          position: 'absolute',
          top: '20px',
          left: '20px',
          background: 'rgba(0,0,0,0.7)',
          color: 'white',
          padding: '15px',
          borderRadius: '10px',
          fontSize: '14px',
        }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#FFD700' }}>🗺️ 地图说明</h3>
          <p>🖱️ 点击地面移动</p>
          <p>🟢 绿色圆圈 = 传送点</p>
          <p>🟫 棕色方块 = 障碍物</p>
          <p>🔵 蓝色圆圈 = 你的角色</p>
        </div>

        <div className="map-controls">
          <button onClick={() => navigate('/city')}>返回城市</button>
          <button onClick={() => navigate('/exorcism')}>降魔任务</button>
          <button onClick={() => navigate('/daily')}>每日任务</button>
          <button onClick={() => navigate('/create-character')}>角色创建</button>
        </div>
      </div>
    </div>
  );
}
