import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../config';
import './GameMainPage.css';

interface CharacterInfo {
  _id: string;
  name: string;
  sect: string;
  level: number;
  exp: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  coins: number;
  gems: number;
}

export default function GameMainPage() {
  const navigate = useNavigate();
  const [character, setCharacter] = useState<CharacterInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [activePanel, setActivePanel] = useState<string | null>(null);

  useEffect(() => {
    fetchCharacterInfo();
  }, []);

  const fetchCharacterInfo = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/character`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setCharacter(data);
      } else {
        // 没有角色，跳转到创建页面
        navigate('/create-character');
      }
    } catch (error) {
      console.error('获取角色信息失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="game-loading">
        <div className="loading-spinner"></div>
        <p>加载中...</p>
      </div>
    );
  }

  if (!character) {
    return null;
  }

  const expProgress = (character.exp / (character.level * 100)) * 100;

  return (
    <div className="game-main-page">
      {/* 顶部导航栏 */}
      <header className="game-header">
        <div className="header-left">
          <div className="game-logo">
            <span className="logo-icon">⚔️</span>
            <span className="logo-text">仙灵纪元</span>
          </div>
        </div>

        <div className="header-center">
          <div className="character-status">
            <div className="character-avatar-small">
              <div className="avatar-icon">👤</div>
              <div className="level-badge">{character.level}</div>
            </div>
            <div className="character-info">
              <div className="character-name">{character.name}</div>
              <div className="character-sect">{getSectName(character.sect)}</div>
            </div>
          </div>
        </div>

        <div className="header-right">
          <div className="currency-display">
            <div className="currency-item">
              <span className="currency-icon">💰</span>
              <span className="currency-value">{character.coins.toLocaleString()}</span>
            </div>
            <div className="currency-item">
              <span className="currency-icon">💎</span>
              <span className="currency-value">{character.gems}</span>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            退出
          </button>
        </div>
      </header>

      {/* 主要内容区域 */}
      <main className="game-content">
        {/* 左侧角色信息面板 */}
        <aside className="left-panel">
          <div className="character-card">
            <div className="character-portrait">
              <svg viewBox="0 0 200 280" className="character-svg">
                <ellipse cx="100" cy="200" rx="40" ry="60" fill="#667eea" opacity="0.3"/>
                <circle cx="100" cy="80" r="45" fill="#ffd5b4"/>
                <path d="M 55 60 Q 50 40, 70 30 Q 90 25, 100 28 Q 110 25, 130 30 Q 150 40, 145 60 L 140 75 Q 130 65, 120 68 Q 110 65, 100 68 Q 90 65, 80 68 Q 70 65, 60 75 Z" 
                      fill="#2c3e50"/>
                <ellipse cx="85" cy="75" rx="8" ry="12" fill="#2c3e50"/>
                <ellipse cx="115" cy="75" rx="8" ry="12" fill="#2c3e50"/>
                <circle cx="87" cy="73" r="3" fill="#fff"/>
                <circle cx="117" cy="73" r="3" fill="#fff"/>
                <path d="M 90 95 Q 100 100, 110 95" stroke="#e74c3c" strokeWidth="2" fill="none" strokeLinecap="round"/>
                <text x="100" y="160" fontSize="40" textAnchor="middle">⚡</text>
              </svg>
            </div>

            <div className="character-stats">
              <div className="stat-row">
                <span className="stat-label">生命值</span>
                <div className="stat-bar hp-bar">
                  <div className="stat-fill" style={{ width: `${(character.hp / character.maxHp) * 100}%` }}></div>
                  <span className="stat-text">{character.hp} / {character.maxHp}</span>
                </div>
              </div>

              <div className="stat-row">
                <span className="stat-label">法力值</span>
                <div className="stat-bar mp-bar">
                  <div className="stat-fill" style={{ width: `${(character.mp / character.maxMp) * 100}%` }}></div>
                  <span className="stat-text">{character.mp} / {character.maxMp}</span>
                </div>
              </div>

              <div className="stat-row">
                <span className="stat-label">经验值</span>
                <div className="stat-bar exp-bar">
                  <div className="stat-fill" style={{ width: `${expProgress}%` }}></div>
                  <span className="stat-text">{character.exp} / {character.level * 100}</span>
                </div>
              </div>
            </div>
          </div>

          {/* 快捷功能 */}
          <div className="quick-actions">
            <button className="action-btn" onClick={() => setActivePanel('skills')}>
              <span className="action-icon">✨</span>
              <span className="action-label">技能</span>
            </button>
            <button className="action-btn" onClick={() => setActivePanel('equipment')}>
              <span className="action-icon">🛡️</span>
              <span className="action-label">装备</span>
            </button>
            <button className="action-btn" onClick={() => navigate('/bag')}>
              <span className="action-icon">🎒</span>
              <span className="action-label">背包</span>
            </button>
            <button className="action-btn" onClick={() => navigate('/pet')}>
              <span className="action-icon">🐾</span>
              <span className="action-label">宠物</span>
            </button>
          </div>
        </aside>

        {/* 中间主要游戏区域 */}
        <section className="center-panel">
          <div className="game-scene">
            <div className="scene-background">
              <div className="scene-layer layer-1"></div>
              <div className="scene-layer layer-2"></div>
              <div className="scene-layer layer-3"></div>
            </div>

            <div className="scene-content">
              <h2 className="scene-title">天玄宗广场</h2>
              <p className="scene-description">仙灵世界的中心，冒险从这里开始</p>

              <div className="scene-actions">
                <div className="action-card" onClick={() => navigate('/exorcism')}>
                  <div className="card-icon">⚔️</div>
                  <div className="card-title">降魔任务</div>
                  <div className="card-description">挑战强大的魔物</div>
                </div>

                <div className="action-card" onClick={() => navigate('/daily')}>
                  <div className="card-icon">📋</div>
                  <div className="card-title">日常任务</div>
                  <div className="card-description">完成每日挑战</div>
                </div>

                <div className="action-card" onClick={() => setActivePanel('shop')}>
                  <div className="card-icon">🏪</div>
                  <div className="card-title">商店</div>
                  <div className="card-description">购买装备和道具</div>
                </div>

                <div className="action-card" onClick={() => navigate('/battle')}>
                  <div className="card-icon">⚡</div>
                  <div className="card-title">竞技场</div>
                  <div className="card-description">与其他玩家对战</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 右侧功能面板 */}
        <aside className="right-panel">
          <div className="panel-tabs">
            <button 
              className={`tab-btn ${activePanel === 'chat' ? 'active' : ''}`}
              onClick={() => setActivePanel('chat')}
            >
              💬 聊天
            </button>
            <button 
              className={`tab-btn ${activePanel === 'friends' ? 'active' : ''}`}
              onClick={() => setActivePanel('friends')}
            >
              👥 好友
            </button>
            <button 
              className={`tab-btn ${activePanel === 'guild' ? 'active' : ''}`}
              onClick={() => setActivePanel('guild')}
            >
              🏰 公会
            </button>
          </div>

          <div className="panel-content">
            {activePanel === 'chat' && (
              <div className="chat-panel">
                <div className="chat-messages">
                  <div className="system-message">欢迎来到仙灵纪元！</div>
                  <div className="system-message">开始你的冒险之旅吧！</div>
                </div>
                <div className="chat-input">
                  <input type="text" placeholder="输入消息..." />
                  <button>发送</button>
                </div>
              </div>
            )}

            {activePanel === 'friends' && (
              <div className="friends-panel">
                <div className="panel-header">
                  <h3>好友列表</h3>
                  <button className="add-btn">+</button>
                </div>
                <div className="friends-list">
                  <div className="empty-state">
                    <span className="empty-icon">👥</span>
                    <p>还没有好友</p>
                    <button className="btn-primary-small">添加好友</button>
                  </div>
                </div>
              </div>
            )}

            {activePanel === 'guild' && (
              <div className="guild-panel">
                <div className="panel-header">
                  <h3>公会</h3>
                </div>
                <div className="guild-content">
                  <div className="empty-state">
                    <span className="empty-icon">🏰</span>
                    <p>还未加入公会</p>
                    <button className="btn-primary-small">创建公会</button>
                    <button className="btn-secondary-small">加入公会</button>
                  </div>
                </div>
              </div>
            )}

            {!activePanel && (
              <div className="panel-welcome">
                <h3>欢迎回来！</h3>
                <p>选择一个标签查看更多内容</p>
              </div>
            )}
          </div>
        </aside>
      </main>
    </div>
  );
}

function getSectName(sectId: string): string {
  const sects: Record<string, string> = {
    tianxuan: '天玄宗',
    jianxin: '剑心派',
    lingyin: '灵音阁',
    youming: '幽冥殿',
  };
  return sects[sectId] || sectId;
}
