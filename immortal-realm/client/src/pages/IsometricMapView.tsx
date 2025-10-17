import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IsometricEngine } from '../game/IsometricEngine';
import { getIsometricMapConfig } from '../game/maps/isometric';
import './MapView.css';

export default function IsometricMapView() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<IsometricEngine | null>(null);
  const [currentMapId, setCurrentMapId] = useState('main_city');
  const [showDialogue, setShowDialogue] = useState(false);
  const [dialogueContent, setDialogueContent] = useState<string[]>([]);
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [npcName, setNpcName] = useState('');
  const navigate = useNavigate();

  // 初始化游戏引擎
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const mapConfig = getIsometricMapConfig(currentMapId);
    if (!mapConfig) {
      console.error('地图数据不存在:', currentMapId);
      return;
    }

    // 设置画布尺寸
    canvas.width = 1200;
    canvas.height = 800;

    // 创建游戏引擎
    const engine = new IsometricEngine({
      canvas,
      mapData: mapConfig.map,
      portals: mapConfig.portals,
      npcs: mapConfig.npcs,
      onPortalClick: handlePortalClick,
      onNPCClick: handleNPCClick,
      onEncounter: handleEncounter,
    });

    engineRef.current = engine;
    engine.start();

    return () => {
      engine.stop();
    };
  }, [currentMapId]);

  /**
   * 处理传送门点击
   */
  const handlePortalClick = (targetMapId: string) => {
    console.log('传送到:', targetMapId);
    const newMapConfig = getIsometricMapConfig(targetMapId);

    if (newMapConfig && engineRef.current) {
      setCurrentMapId(targetMapId);
      engineRef.current.switchMap(
        newMapConfig.map,
        newMapConfig.portals,
        newMapConfig.npcs
      );
    }
  };

  /**
   * 处理NPC点击
   */
  const handleNPCClick = (npcId: string, dialogue: string[]) => {
    console.log('与NPC对话:', npcId);
    setNpcName(npcId);
    setDialogueContent(dialogue);
    setDialogueIndex(0);
    setShowDialogue(true);
  };

  /**
   * 处理随机遇敌
   */
  const handleEncounter = () => {
    console.log('触发战斗！');
    if (confirm('遭遇敌人！是否进入战斗？')) {
      navigate('/battle');
    }
  };

  /**
   * 对话框下一句
   */
  const nextDialogue = () => {
    if (dialogueIndex < dialogueContent.length - 1) {
      setDialogueIndex(dialogueIndex + 1);
    } else {
      setShowDialogue(false);
      setDialogueIndex(0);
    }
  };

  /**
   * 获取地图中文名
   */
  const getMapName = (mapId: string): string => {
    const names: Record<string, string> = {
      main_city: '主城',
      tiangong: '天宫',
      longgong: '龙宫',
      fangcunshan: '方寸山',
      nuercun: '女儿村',
    };
    return names[mapId] || mapId;
  };

  return (
    <div className="map-view">
      {/* 地图信息栏 */}
      <div className="map-header">
        <h2>🗺️ {getMapName(currentMapId)} (等轴视角)</h2>
        <div className="map-controls">
          <button onClick={() => navigate('/city')}>🏠 返回城市</button>
          <button onClick={() => navigate('/map')}>🔄 切换视角</button>
          <button onClick={() => navigate('/bag')}>🎒 背包</button>
          <button onClick={() => navigate('/daily')}>📋 任务</button>
        </div>
      </div>

      {/* 游戏画布 */}
      <div className="map-canvas-container">
        <canvas
          ref={canvasRef}
          style={{
            border: '3px solid #FFD700',
            borderRadius: '10px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
            cursor: 'pointer',
            display: 'block',
            margin: '0 auto',
            background: '#1a1a2e',
          }}
        />
      </div>

      {/* 操作说明 */}
      <div className="map-instructions">
        <div className="instruction-item">
          <span className="icon">🖱️</span>
          <span>点击地面移动</span>
        </div>
        <div className="instruction-item">
          <span className="icon">💎</span>
          <span>等轴视角（梦幻西游风格）</span>
        </div>
        <div className="instruction-item">
          <span className="icon">🟣</span>
          <span>紫色光圈 = 传送门</span>
        </div>
        <div className="instruction-item">
          <span className="icon">🎭</span>
          <span>漫画风角色</span>
        </div>
      </div>

      {/* NPC对话框 */}
      {showDialogue && (
        <div className="dialogue-overlay" onClick={nextDialogue}>
          <div className="dialogue-box" onClick={(e) => e.stopPropagation()}>
            <div className="dialogue-header">
              <span className="npc-name">{npcName}</span>
              <button
                className="close-btn"
                onClick={() => setShowDialogue(false)}
              >
                ✕
              </button>
            </div>
            <div className="dialogue-content">
              <p>{dialogueContent[dialogueIndex]}</p>
            </div>
            <div className="dialogue-footer">
              <button onClick={nextDialogue}>
                {dialogueIndex < dialogueContent.length - 1
                  ? '下一句 ▶'
                  : '关闭'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 快捷地图切换 */}
      <div className="map-switcher">
        <h4>快速传送</h4>
        <div className="map-buttons">
          <button onClick={() => handlePortalClick('main_city')}>
            主城
          </button>
          <button onClick={() => handlePortalClick('tiangong')}>天宫</button>
          <button onClick={() => handlePortalClick('longgong')}>龙宫</button>
          <button onClick={() => handlePortalClick('fangcunshan')}>
            方寸山
          </button>
          <button onClick={() => handlePortalClick('nuercun')}>
            女儿村
          </button>
        </div>
      </div>

      {/* 特色说明 */}
      <div
        style={{
          position: 'absolute',
          top: '100px',
          right: '20px',
          background: 'rgba(0, 0, 0, 0.8)',
          padding: '15px',
          borderRadius: '10px',
          border: '2px solid #FFD700',
          color: 'white',
          maxWidth: '250px',
          pointerEvents: 'auto',
          zIndex: 10,
        }}
      >
        <h4 style={{ color: '#FFD700', margin: '0 0 10px 0' }}>
          ✨ 梦幻西游风格
        </h4>
        <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '13px' }}>
          <li>等轴视角（Isometric）</li>
          <li>菱形瓦片地图</li>
          <li>3D高度效果</li>
          <li>漫画风角色</li>
          <li>行走动画</li>
          <li>传送门特效</li>
        </ul>
      </div>
    </div>
  );
}
