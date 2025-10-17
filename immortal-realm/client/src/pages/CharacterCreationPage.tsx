import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../config';
import './CharacterCreationPage.css';

// 门派数据
const SECTS = [
  {
    id: 'tianxuan',
    name: '天玄宗',
    description: '御雷驱电，法术无双',
    color: '#667eea',
    icon: '⚡',
    features: ['法术攻击', '群体伤害', '控制技能']
  },
  {
    id: 'jianxin',
    name: '剑心派',
    description: '剑气纵横，一剑破万法',
    color: '#f093fb',
    icon: '⚔️',
    features: ['物理攻击', '暴击伤害', '连击技能']
  },
  {
    id: 'lingyin',
    name: '灵音阁',
    description: '琴音袅袅，治愈万物',
    color: '#4facfe',
    icon: '🎵',
    features: ['治疗辅助', '增益BUFF', '复活技能']
  },
  {
    id: 'youming',
    name: '幽冥殿',
    description: '诅咒封印，控制全场',
    color: '#fa709a',
    icon: '🌙',
    features: ['封印控制', '持续伤害', '减益DEBUFF']
  }
];

// 角色外观预设
const CHARACTER_PRESETS = [
  { id: 1, name: '英勇战士', hair: '#2c3e50', skin: '#ffd5b4', style: 'warrior' },
  { id: 2, name: '神秘法师', hair: '#8e44ad', skin: '#f5cba7', style: 'mage' },
  { id: 3, name: '优雅刺客', hair: '#34495e', skin: '#fadbd8', style: 'assassin' },
  { id: 4, name: '圣洁牧师', hair: '#f39c12', skin: '#f8e5d5', style: 'priest' },
];

export default function CharacterCreationPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: 选择门派, 2: 自定义外观, 3: 输入名字
  const [selectedSect, setSelectedSect] = useState('');
  const [characterName, setCharacterName] = useState('');
  const [selectedPreset, setSelectedPreset] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSectSelect = (sectId: string) => {
    setSelectedSect(sectId);
    setStep(2);
  };

  const handlePresetSelect = (presetId: number) => {
    setSelectedPreset(presetId);
  };

  const handleCreateCharacter = async () => {
    if (characterName.trim().length < 2 || characterName.trim().length > 12) {
      setError('角色名长度必须在2-12个字符之间');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/character/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: characterName.trim(),
          sect: selectedSect,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        // 创建成功，跳转到游戏主界面
        navigate('/game');
      } else {
        setError(result.message || '创建失败，请重试');
      }
    } catch (err) {
      setError('网络错误，请重试');
    } finally {
      setLoading(false);
    }
  };

  const selectedSectData = SECTS.find(s => s.id === selectedSect);
  const selectedPresetData = CHARACTER_PRESETS.find(p => p.id === selectedPreset);

  return (
    <div className="character-creation-page">
      {/* 背景装饰 */}
      <div className="bg-decoration">
        <div className="cloud cloud-1"></div>
        <div className="cloud cloud-2"></div>
        <div className="cloud cloud-3"></div>
      </div>

      <div className="creation-container">
        {/* 进度指示器 */}
        <div className="progress-indicator">
          <div className={`progress-step ${step >= 1 ? 'active' : ''}`}>
            <div className="step-number">1</div>
            <div className="step-label">选择门派</div>
          </div>
          <div className="progress-line"></div>
          <div className={`progress-step ${step >= 2 ? 'active' : ''}`}>
            <div className="step-number">2</div>
            <div className="step-label">自定义形象</div>
          </div>
          <div className="progress-line"></div>
          <div className={`progress-step ${step >= 3 ? 'active' : ''}`}>
            <div className="step-number">3</div>
            <div className="step-label">命名角色</div>
          </div>
        </div>

        {/* 步骤1: 选择门派 */}
        {step === 1 && (
          <div className="step-content sect-selection">
            <h2 className="step-title">选择你的门派</h2>
            <p className="step-subtitle">每个门派都有独特的技能和玩法</p>
            
            <div className="sects-grid">
              {SECTS.map(sect => (
                <div
                  key={sect.id}
                  className="sect-card"
                  onClick={() => handleSectSelect(sect.id)}
                  style={{ '--sect-color': sect.color } as React.CSSProperties}
                >
                  <div className="sect-icon">{sect.icon}</div>
                  <h3 className="sect-name">{sect.name}</h3>
                  <p className="sect-description">{sect.description}</p>
                  <div className="sect-features">
                    {sect.features.map((feature, index) => (
                      <span key={index} className="feature-tag">{feature}</span>
                    ))}
                  </div>
                  <button className="select-btn">选择此门派</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 步骤2: 自定义外观 */}
        {step === 2 && (
          <div className="step-content appearance-customization">
            <h2 className="step-title">自定义角色形象</h2>
            <p className="step-subtitle">选择一个预设形象或自定义</p>

            <div className="customization-layout">
              {/* 角色预览 */}
              <div className="character-preview">
                <div className="preview-card">
                  <div className="character-avatar" style={{
                    background: `linear-gradient(135deg, ${selectedSectData?.color}20, ${selectedSectData?.color}40)`
                  }}>
                    {/* 漫画风格角色 */}
                    <svg viewBox="0 0 200 280" className="character-svg">
                      {/* 身体 */}
                      <ellipse cx="100" cy="200" rx="40" ry="60" fill={selectedSectData?.color} opacity="0.3"/>
                      
                      {/* 头部 */}
                      <circle cx="100" cy="80" r="45" fill={selectedPresetData?.skin}/>
                      
                      {/* 头发 */}
                      <path d="M 55 60 Q 50 40, 70 30 Q 90 25, 100 28 Q 110 25, 130 30 Q 150 40, 145 60 L 140 75 Q 130 65, 120 68 Q 110 65, 100 68 Q 90 65, 80 68 Q 70 65, 60 75 Z" 
                            fill={selectedPresetData?.hair}/>
                      
                      {/* 眼睛 */}
                      <ellipse cx="85" cy="75" rx="8" ry="12" fill="#2c3e50"/>
                      <ellipse cx="115" cy="75" rx="8" ry="12" fill="#2c3e50"/>
                      <circle cx="87" cy="73" r="3" fill="#fff"/>
                      <circle cx="117" cy="73" r="3" fill="#fff"/>
                      
                      {/* 嘴巴 */}
                      <path d="M 90 95 Q 100 100, 110 95" stroke="#e74c3c" strokeWidth="2" fill="none" strokeLinecap="round"/>
                      
                      {/* 门派标志 */}
                      <text x="100" y="160" fontSize="40" textAnchor="middle">{selectedSectData?.icon}</text>
                    </svg>
                  </div>
                  <div className="sect-badge" style={{ background: selectedSectData?.color }}>
                    {selectedSectData?.name}
                  </div>
                </div>
              </div>

              {/* 预设选择 */}
              <div className="presets-panel">
                <h3>选择预设形象</h3>
                <div className="presets-grid">
                  {CHARACTER_PRESETS.map(preset => (
                    <div
                      key={preset.id}
                      className={`preset-item ${selectedPreset === preset.id ? 'selected' : ''}`}
                      onClick={() => handlePresetSelect(preset.id)}
                    >
                      <div className="preset-avatar" style={{
                        background: `linear-gradient(135deg, ${preset.hair}, ${preset.skin})`
                      }}>
                        <div className="preset-icon">{preset.style === 'warrior' ? '⚔️' : preset.style === 'mage' ? '🔮' : preset.style === 'assassin' ? '🗡️' : '✨'}</div>
                      </div>
                      <span className="preset-name">{preset.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="step-actions">
              <button className="btn-secondary" onClick={() => setStep(1)}>
                上一步
              </button>
              <button className="btn-primary" onClick={() => setStep(3)}>
                下一步
              </button>
            </div>
          </div>
        )}

        {/* 步骤3: 输入名字 */}
        {step === 3 && (
          <div className="step-content name-input">
            <h2 className="step-title">为你的角色命名</h2>
            <p className="step-subtitle">这将是你在仙灵世界的称号</p>

            <div className="name-input-section">
              <div className="final-preview">
                <div className="character-card">
                  <div className="character-avatar-small" style={{
                    background: `linear-gradient(135deg, ${selectedSectData?.color}20, ${selectedSectData?.color}40)`
                  }}>
                    <svg viewBox="0 0 200 280" className="character-svg">
                      <ellipse cx="100" cy="200" rx="40" ry="60" fill={selectedSectData?.color} opacity="0.3"/>
                      <circle cx="100" cy="80" r="45" fill={selectedPresetData?.skin}/>
                      <path d="M 55 60 Q 50 40, 70 30 Q 90 25, 100 28 Q 110 25, 130 30 Q 150 40, 145 60 L 140 75 Q 130 65, 120 68 Q 110 65, 100 68 Q 90 65, 80 68 Q 70 65, 60 75 Z" 
                            fill={selectedPresetData?.hair}/>
                      <ellipse cx="85" cy="75" rx="8" ry="12" fill="#2c3e50"/>
                      <ellipse cx="115" cy="75" rx="8" ry="12" fill="#2c3e50"/>
                      <circle cx="87" cy="73" r="3" fill="#fff"/>
                      <circle cx="117" cy="73" r="3" fill="#fff"/>
                      <path d="M 90 95 Q 100 100, 110 95" stroke="#e74c3c" strokeWidth="2" fill="none" strokeLinecap="round"/>
                      <text x="100" y="160" fontSize="40" textAnchor="middle">{selectedSectData?.icon}</text>
                    </svg>
                  </div>
                  <div className="character-info">
                    <div className="sect-label" style={{ color: selectedSectData?.color }}>
                      {selectedSectData?.name}
                    </div>
                    <div className="character-name-display">
                      {characterName || '未命名'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="characterName">角色名称</label>
                <input
                  id="characterName"
                  type="text"
                  value={characterName}
                  onChange={(e) => setCharacterName(e.target.value)}
                  placeholder="请输入2-12个字符"
                  maxLength={12}
                  className="name-input-field"
                />
                <div className="input-hint">
                  {characterName.length}/12 字符
                </div>
              </div>

              {error && <div className="error-message">{error}</div>}
            </div>

            <div className="step-actions">
              <button className="btn-secondary" onClick={() => setStep(2)}>
                上一步
              </button>
              <button 
                className="btn-primary btn-create" 
                onClick={handleCreateCharacter}
                disabled={loading || !characterName.trim()}
              >
                {loading ? '创建中...' : '开始冒险'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
