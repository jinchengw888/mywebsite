import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { EnhancedIsometricEngine } from '../game/EnhancedIsometricEngine';
import { getIsometricMapConfig } from '../game/maps/isometric';
import { WeatherType } from '../game/WeatherSystem';
import { AttackType, WeaponType } from '../game/AttackAnimation';
import './MapView.css';

export default function EnhancedMapView() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<EnhancedIsometricEngine | null>(null);
  const [currentMapId, setCurrentMapId] = useState('main_city');
  const [showDialogue, setShowDialogue] = useState(false);
  const [dialogueContent, setDialogueContent] = useState<string[]>([]);
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [npcName, setNpcName] = useState('');
  const [currentWeather, setCurrentWeather] = useState<WeatherType>(WeatherType.NONE);
  const [ambientLight, setAmbientLight] = useState(0.7);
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

    canvas.width = 1200;
    canvas.height = 800;

    const engine = new EnhancedIsometricEngine({
      canvas,
      mapData: mapConfig.map,
      portals: mapConfig.portals,
      npcs: mapConfig.npcs,
      enableCamera: true,
      enableWeather: true,
      enableMinimap: true,
      enableParticles: true,
      enableLighting: true,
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

  const handleNPCClick = (npcId: string, dialogue: string[]) => {
    console.log('与NPC对话:', npcId);
    setNpcName(npcId);
    setDialogueContent(dialogue);
    setDialogueIndex(0);
    setShowDialogue(true);
  };

  const handleEncounter = () => {
    console.log('触发战斗！');
    if (confirm('遭遇敌人！是否进入战斗？')) {
      navigate('/battle');
    }
  };

  const nextDialogue = () => {
    if (dialogueIndex < dialogueContent.length - 1) {
      setDialogueIndex(dialogueIndex + 1);
    } else {
      setShowDialogue(false);
      setDialogueIndex(0);
    }
  };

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

  // 天气控制
  const changeWeather = (weather: WeatherType) => {
    if (engineRef.current) {
      engineRef.current.setWeather(weather);
      setCurrentWeather(weather);
    }
  };

  // 光照控制
  const changeLighting = (intensity: number) => {
    if (engineRef.current) {
      engineRef.current.setAmbientLight(intensity);
      setAmbientLight(intensity);
    }
  };

  // 攻击测试
  const testAttack = (attackType: AttackType, weaponType: WeaponType) => {
    if (engineRef.current) {
      engineRef.current.attack(attackType, weaponType);
    }
  };

  return (
    <div className="map-view">
      {/* 地图信息栏 */}
      <div className="map-header">
        <h2>✨ {getMapName(currentMapId)} (增强版)</h2>
        <div className="map-controls">
          <button onClick={() => navigate('/city')}>🏠 返回城市</button>
          <button onClick={() => navigate('/map-isometric')}>🔙 标准版</button>
          <button onClick={() => navigate('/bag')}>🎒 背包</button>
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

      {/* 功能控制面板 */}
      <div
        style={{
          position: 'absolute',
          top: '100px',
          left: '20px',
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
        <h4 style={{ color: '#FFD700', margin: '0 0 10px 0' }}>🎮 功能控制</h4>

        {/* 天气控制 */}
        <div style={{ marginBottom: '15px' }}>
          <strong>天气效果：</strong>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5px', marginTop: '5px' }}>
            <button
              onClick={() => changeWeather(WeatherType.NONE)}
              style={{
                padding: '5px',
                fontSize: '11px',
                background: currentWeather === WeatherType.NONE ? '#4CAF50' : '#666',
              }}
            >
              无
            </button>
            <button
              onClick={() => changeWeather(WeatherType.RAIN)}
              style={{
                padding: '5px',
                fontSize: '11px',
                background: currentWeather === WeatherType.RAIN ? '#4CAF50' : '#666',
              }}
            >
              🌧️ 雨
            </button>
            <button
              onClick={() => changeWeather(WeatherType.SNOW)}
              style={{
                padding: '5px',
                fontSize: '11px',
                background: currentWeather === WeatherType.SNOW ? '#4CAF50' : '#666',
              }}
            >
              ❄️ 雪
            </button>
            <button
              onClick={() => changeWeather(WeatherType.STORM)}
              style={{
                padding: '5px',
                fontSize: '11px',
                background: currentWeather === WeatherType.STORM ? '#4CAF50' : '#666',
              }}
            >
              ⛈️ 暴风雨
            </button>
          </div>
        </div>

        {/* 光照控制 */}
        <div style={{ marginBottom: '15px' }}>
          <strong>环境光：</strong>
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={ambientLight}
            onChange={(e) => changeLighting(parseFloat(e.target.value))}
            style={{ width: '100%', marginTop: '5px' }}
          />
          <div style={{ fontSize: '11px', textAlign: 'center' }}>
            {ambientLight === 1 ? '白天' : ambientLight > 0.5 ? '黄昏' : '夜晚'}
          </div>
        </div>

        {/* 攻击测试 */}
        <div>
          <strong>攻击测试：</strong>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5px', marginTop: '5px' }}>
            <button
              onClick={() => testAttack(AttackType.SLASH, WeaponType.SWORD)}
              style={{ padding: '5px', fontSize: '11px' }}
            >
              ⚔️ 斩击
            </button>
            <button
              onClick={() => testAttack(AttackType.THRUST, WeaponType.SPEAR)}
              style={{ padding: '5px', fontSize: '11px' }}
            >
              🗡️ 突刺
            </button>
            <button
              onClick={() => testAttack(AttackType.SWING, WeaponType.AXE)}
              style={{ padding: '5px', fontSize: '11px' }}
            >
              🪓 横扫
            </button>
            <button
              onClick={() => testAttack(AttackType.MAGIC, WeaponType.STAFF)}
              style={{ padding: '5px', fontSize: '11px' }}
            >
              🔮 魔法
            </button>
          </div>
        </div>
      </div>

      {/* 功能说明 */}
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
        <h4 style={{ color: '#FFD700', margin: '0 0 10px 0' }}>✨ 新增功能</h4>
        <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '13px' }}>
          <li>📷 相机跟随</li>
          <li>🌦️ 天气系统</li>
          <li>🗺️ 小地图</li>
          <li>✨ 粒子效果</li>
          <li>⚔️ 攻击动画</li>
          <li>💡 动态光照</li>
          <li>👣 脚印特效</li>
          <li>🎯 小地图点击移动</li>
        </ul>
      </div>

      {/* NPC对话框 */}
      {showDialogue && (
        <div className="dialogue-overlay" onClick={nextDialogue}>
          <div className="dialogue-box" onClick={(e) => e.stopPropagation()}>
            <div className="dialogue-header">
              <span className="npc-name">{npcName}</span>
              <button className="close-btn" onClick={() => setShowDialogue(false)}>
                ✕
              </button>
            </div>
            <div className="dialogue-content">
              <p>{dialogueContent[dialogueIndex]}</p>
            </div>
            <div className="dialogue-footer">
              <button onClick={nextDialogue}>
                {dialogueIndex < dialogueContent.length - 1 ? '下一句 ▶' : '关闭'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 快捷地图切换 */}
      <div className="map-switcher">
        <h4>快速传送</h4>
        <div className="map-buttons">
          <button onClick={() => handlePortalClick('main_city')}>主城</button>
          <button onClick={() => handlePortalClick('tiangong')}>天宫</button>
          <button onClick={() => handlePortalClick('longgong')}>龙宫</button>
          <button onClick={() => handlePortalClick('fangcunshan')}>方寸山</button>
          <button onClick={() => handlePortalClick('nuercun')}>女儿村</button>
        </div>
      </div>
    </div>
  );
}
