import { useState } from 'react';
import { AnimationState, Direction } from '../utils/CharacterSpriteGenerator';
import CharacterSprite from '../components/CharacterSprite';
import IsometricMapWithCharacter from '../components/IsometricMapWithCharacter';
import EnhancedIsometricMap from '../components/EnhancedIsometricMap';
import './CharacterSpriteDemo.css';

export default function CharacterSpriteDemo() {
  const [selectedSect, setSelectedSect] = useState('tianxuan');
  const [animation, setAnimation] = useState<AnimationState>('idle');
  const [direction, setDirection] = useState<Direction>('down');
  const [showMap, setShowMap] = useState(false);
  const [useEnhancedMap, setUseEnhancedMap] = useState(true);

  const sects = [
    { id: 'tianxuan', name: '天玄宗', icon: '⚡', color: '#667eea' },
    { id: 'jianxin', name: '剑心派', icon: '⚔️', color: '#e74c3c' },
    { id: 'lingyin', name: '灵音阁', icon: '🎵', color: '#3498db' },
    { id: 'youming', name: '幽冥殿', icon: '🌙', color: '#8e44ad' },
  ];

  const animations: AnimationState[] = ['idle', 'walk', 'attack'];
  const directions: Direction[] = ['down', 'left', 'right', 'up'];

  if (showMap) {
    return (
      <div className="sprite-demo-page">
        <div className="demo-header">
          <h1>🎮 {useEnhancedMap ? '真实2D素材地图' : '基础地图'} + 角色动画演示</h1>
          <div className="header-controls">
            <button className="back-btn" onClick={() => setShowMap(false)}>
              ← 返回角色编辑器
            </button>
            <button className="toggle-btn" onClick={() => setUseEnhancedMap(!useEnhancedMap)}>
              {useEnhancedMap ? '🎨 切换到基础地图' : '✨ 切换到真实素材'}
            </button>
          </div>
        </div>
        {useEnhancedMap ? (
          <EnhancedIsometricMap sect={selectedSect} />
        ) : (
          <IsometricMapWithCharacter sect={selectedSect} />
        )}
      </div>
    );
  }

  return (
    <div className="sprite-demo-page">
      <div className="demo-header">
        <h1>🎨 角色精灵编辑器</h1>
        <p>梦幻西游风格 2D 动画角色</p>
      </div>

      <div className="demo-content">
        {/* 左侧控制面板 */}
        <div className="control-panel">
          <section className="control-section">
            <h3>选择门派</h3>
            <div className="sect-grid">
              {sects.map(sect => (
                <button
                  key={sect.id}
                  className={`sect-btn ${selectedSect === sect.id ? 'active' : ''}`}
                  onClick={() => setSelectedSect(sect.id)}
                  style={{ '--sect-color': sect.color } as React.CSSProperties}
                >
                  <span className="sect-icon">{sect.icon}</span>
                  <span className="sect-name">{sect.name}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="control-section">
            <h3>动画状态</h3>
            <div className="button-group">
              {animations.map(anim => (
                <button
                  key={anim}
                  className={`control-btn ${animation === anim ? 'active' : ''}`}
                  onClick={() => setAnimation(anim)}
                >
                  {anim === 'idle' ? '🧘 待机' : anim === 'walk' ? '🚶 行走' : '⚔️ 攻击'}
                </button>
              ))}
            </div>
          </section>

          <section className="control-section">
            <h3>移动方向</h3>
            <div className="direction-grid">
              <div></div>
              <button
                className={`direction-btn ${direction === 'up' ? 'active' : ''}`}
                onClick={() => setDirection('up')}
              >
                ↑
              </button>
              <div></div>
              <button
                className={`direction-btn ${direction === 'left' ? 'active' : ''}`}
                onClick={() => setDirection('left')}
              >
                ←
              </button>
              <div className="direction-center">
                <CharacterSprite
                  sect={selectedSect}
                  animation={animation}
                  direction={direction}
                  scale={1.5}
                />
              </div>
              <button
                className={`direction-btn ${direction === 'right' ? 'active' : ''}`}
                onClick={() => setDirection('right')}
              >
                →
              </button>
              <div></div>
              <button
                className={`direction-btn ${direction === 'down' ? 'active' : ''}`}
                onClick={() => setDirection('down')}
              >
                ↓
              </button>
              <div></div>
            </div>
          </section>

          <section className="control-section">
            <button className="map-btn" onClick={() => setShowMap(true)}>
              🗺️ 在地图中查看
            </button>
          </section>
        </div>

        {/* 右侧预览区域 */}
        <div className="preview-panel">
          <div className="preview-card">
            <h3>角色预览</h3>
            <div className="preview-stage">
              <CharacterSprite
                sect={selectedSect}
                animation={animation}
                direction={direction}
                scale={3}
              />
            </div>
            <div className="preview-info">
              <div className="info-row">
                <span className="info-label">门派：</span>
                <span className="info-value">
                  {sects.find(s => s.id === selectedSect)?.name}
                </span>
              </div>
              <div className="info-row">
                <span className="info-label">动画：</span>
                <span className="info-value">
                  {animation === 'idle' ? '待机' : animation === 'walk' ? '行走' : '攻击'}
                </span>
              </div>
              <div className="info-row">
                <span className="info-label">方向：</span>
                <span className="info-value">
                  {direction === 'down' ? '向下' : direction === 'up' ? '向上' : 
                   direction === 'left' ? '向左' : '向右'}
                </span>
              </div>
            </div>
          </div>

          <div className="preview-card">
            <h3>所有动画帧</h3>
            <div className="frames-grid">
              {animations.map(anim => (
                <div key={anim} className="frame-row">
                  <span className="frame-label">
                    {anim === 'idle' ? '待机' : anim === 'walk' ? '行走' : '攻击'}
                  </span>
                  <div className="frame-sprites">
                    {directions.map(dir => (
                      <div key={dir} className="frame-sprite">
                        <CharacterSprite
                          sect={selectedSect}
                          animation={anim}
                          direction={dir}
                          scale={1}
                        />
                        <span className="frame-dir">
                          {dir === 'down' ? '↓' : dir === 'up' ? '↑' : 
                           dir === 'left' ? '←' : '→'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
