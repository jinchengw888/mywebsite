import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as PIXI from 'pixi.js';
import { findPath, smoothPath, Point } from '../utils/pathfinding';
import './MapView.css';

export default function MapView() {
  const canvasRef = useRef<HTMLDivElement>(null);
  const appRef = useRef<PIXI.Application | null>(null);
  const characterRef = useRef<PIXI.Sprite | null>(null);
  const [isMoving, setIsMoving] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!canvasRef.current) return;

    // 创建 PixiJS 应用
    const app = new PIXI.Application();
    
    app.init({
      width: 800,
      height: 600,
      backgroundColor: 0x1a1a1a,
      antialias: true,
    }).then(() => {
      if (canvasRef.current && app.canvas) {
        canvasRef.current.appendChild(app.canvas);
        appRef.current = app;
        
        // 初始化地图
        initMap(app);
      }
    });

    return () => {
      app.destroy(true);
    };
  }, []);


  const initMap = async (app: PIXI.Application) => {
    // 加载地图背景
    const mapTexture = await PIXI.Assets.load('/assets/maps/tianxuan_map.svg');
    const mapSprite = new PIXI.Sprite(mapTexture);
    mapSprite.width = 800;
    mapSprite.height = 600;
    app.stage.addChild(mapSprite);

    // 创建角色精灵
    const characterTexture = await PIXI.Assets.load('/assets/characters/mortal_male.svg');
    const character = new PIXI.Sprite(characterTexture);
    character.anchor.set(0.5);
    character.x = 400;
    character.y = 300;
    character.width = 64;
    character.height = 64;
    app.stage.addChild(character);
    characterRef.current = character;

    // 添加传送点
    addTeleportPoints(app);

    // 添加点击事件
    app.stage.interactive = true;
    app.stage.on('pointerdown', (event) => {
      handleMapClick(event.global.x, event.global.y);
    });

    // 添加游戏循环
    app.ticker.add(() => {
      updateCharacter();
      checkEncounter();
    });
  };

  const addTeleportPoints = (app: PIXI.Application) => {
    const teleportPoints = [
      { x: 100, y: 100, label: '主城', mapId: 'main_city' },
      { x: 700, y: 100, label: '野外', mapId: 'wild_area' },
      { x: 100, y: 500, label: '副本', mapId: 'dungeon' },
    ];

    teleportPoints.forEach(point => {
      const graphics = new PIXI.Graphics();
      graphics.beginFill(0x00ff00, 0.5);
      graphics.drawCircle(0, 0, 30);
      graphics.endFill();
      graphics.x = point.x;
      graphics.y = point.y;
      graphics.interactive = true;
      graphics.cursor = 'pointer';

      graphics.on('pointerdown', () => {
        handleTeleport(point.mapId);
      });

      app.stage.addChild(graphics);

      // 添加文字标签
      const text = new PIXI.Text(point.label, {
        fontSize: 14,
        fill: 0xffffff,
      });
      text.anchor.set(0.5);
      text.x = point.x;
      text.y = point.y - 40;
      app.stage.addChild(text);
    });
  };

  const handleMapClick = (x: number, y: number) => {
    if (!characterRef.current || isMoving) return;

    const character = characterRef.current;
    const start = { x: character.x, y: character.y };
    const end = { x, y };

    // 使用 A* 寻路
    const path = findPath(start, end);
    const smoothedPath = smoothPath(path);

    // 移动角色
    moveAlongPath(smoothedPath);
  };

  const moveAlongPath = (path: Point[]) => {
    if (!characterRef.current || path.length === 0) return;

    setIsMoving(true);
    const character = characterRef.current;
    let currentIndex = 0;
    const speed = 3;

    const moveStep = () => {
      if (currentIndex >= path.length) {
        setIsMoving(false);
        return;
      }

      const target = path[currentIndex];
      const dx = target.x - character.x;
      const dy = target.y - character.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < speed) {
        character.x = target.x;
        character.y = target.y;
        currentIndex++;
      } else {
        character.x += (dx / distance) * speed;
        character.y += (dy / distance) * speed;
      }

      requestAnimationFrame(moveStep);
    };

    moveStep();
  };

  const updateCharacter = () => {
    // 更新角色动画等
  };

  const checkEncounter = () => {
    // 随机遭遇检测
    if (Math.random() < 0.0001 && !isMoving) {
      triggerEncounter();
    }
  };

  const triggerEncounter = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch('http://localhost:3000/api/encounter/start', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          playerLevel: 10,
          partySize: 1,
        }),
      });

      const result = await response.json();

      if (result.success) {
        navigate('/battle', {
          state: {
            monsters: result.monsters,
            battleType: 'wild',
          },
        });
      }
    } catch (error) {
      console.error('遭遇战斗失败:', error);
    }
  };

  const handleTeleport = (mapId: string) => {
    console.log('传送到:', mapId);
    // 重新加载地图
  };

  return (
    <div className="map-view">
      <div className="map-container" ref={canvasRef} />
      
      <div className="map-ui">
        <div className="minimap">
          <div className="minimap-title">小地图</div>
        </div>

        <div className="map-controls">
          <button onClick={() => navigate('/city')}>返回城市</button>
          <button onClick={() => navigate('/exorcism')}>降魔任务</button>
          <button onClick={() => navigate('/daily')}>每日任务</button>
        </div>
      </div>
    </div>
  );
}
