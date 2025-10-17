import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../config';
import './NewCharacterCreatePage.css';
import CharacterAvatar, { Race, Gender, skinColors, hairColors } from '../components/CharacterAvatar';
import { races } from '../data/races';
import './CharacterCreatePage.css';

export default function NewCharacterCreatePage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: 人种, 2: 性别, 3: 外观, 4: 名字
  const [race, setRace] = useState<Race>(Race.HUMAN);
  const [gender, setGender] = useState<Gender>(Gender.MALE);
  const [name, setName] = useState('');
  const [skinColor, setSkinColor] = useState(skinColors.light);
  const [hairColor, setHairColor] = useState(hairColors.black);
  const [hairStyle, setHairStyle] = useState(0);
  const [faceStyle, setFaceStyle] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCreateCharacter = async () => {
    if (!name.trim()) {
      setError('请输入角色名');
      return;
    }

    if (name.trim().length < 2 || name.trim().length > 8) {
      setError('角色名长度必须在2-8个字符之间');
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
          name: name.trim(),
          sect: 'tianxuan', // 默认天玄宗，后续可以让用户选择
        }),
      });

      const result = await response.json();

      if (response.ok) {
        navigate('/city');
      } else {
        setError(result.message || '创建失败');
      }
    } catch (err) {
      setError('网络错误，请重试');
    } finally {
      setLoading(false);
    }
  };

  const getRaceName = (raceId: Race): string => {
    const raceMap = {
      [Race.HUMAN]: '人族',
      [Race.IMMORTAL]: '仙族',
      [Race.DEMON]: '魔族',
    };
    return raceMap[raceId];
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="step-content">
            <h2>选择人种</h2>
            <p className="step-hint">人种决定你的基础属性和可选门派（15级后解锁）</p>
            <div className="race-grid">
              {Object.values(races).map((raceData) => (
                <div
                  key={raceData.id}
                  className={`race-card ${race === raceData.id ? 'selected' : ''}`}
                  onClick={() => setRace(raceData.id as Race)}
                >
                  <div className="race-icon">
                    {raceData.id === 'human' && '👤'}
                    {raceData.id === 'immortal' && '✨'}
                    {raceData.id === 'demon' && '😈'}
                  </div>
                  <h3>{raceData.name}</h3>
                  <p className="race-desc">{raceData.description}</p>
                  <div className="race-features">
                    {raceData.features.map((feature, index) => (
                      <div key={index} className="feature-item">• {feature}</div>
                    ))}
                  </div>
                  <div className="race-stats">
                    <div className="stat-item">
                      <span>生命</span>
                      <span className="stat-value">{raceData.baseStats.hp}</span>
                    </div>
                    <div className="stat-item">
                      <span>法力</span>
                      <span className="stat-value">{raceData.baseStats.mp}</span>
                    </div>
                    <div className="stat-item">
                      <span>攻击</span>
                      <span className="stat-value">{raceData.baseStats.attack}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 2:
        return (
          <div className="step-content">
            <h2>选择性别</h2>
            <div className="gender-section">
              <div className="gender-grid">
                <div
                  className={`gender-card ${gender === Gender.MALE ? 'selected' : ''}`}
                  onClick={() => setGender(Gender.MALE)}
                >
                  <div className="gender-icon">♂</div>
                  <h3>男性</h3>
                  <p>勇敢、力量</p>
                </div>

                <div
                  className={`gender-card ${gender === Gender.FEMALE ? 'selected' : ''}`}
                  onClick={() => setGender(Gender.FEMALE)}
                >
                  <div className="gender-icon">♀</div>
                  <h3>女性</h3>
                  <p>智慧、敏捷</p>
                </div>
              </div>

              <div className="preview-area">
                <h3>角色预览</h3>
                <CharacterAvatar
                  race={race}
                  gender={gender}
                  skinColor={skinColor}
                  hairColor={hairColor}
                  hairStyle={hairStyle}
                  faceStyle={faceStyle}
                  size={250}
                  showAnimation={true}
                />
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="step-content">
            <h2>自定义外观</h2>
            <div className="appearance-editor">
              <div className="preview-section">
                <CharacterAvatar
                  race={race}
                  gender={gender}
                  skinColor={skinColor}
                  hairColor={hairColor}
                  hairStyle={hairStyle}
                  faceStyle={faceStyle}
                  size={300}
                  showAnimation={true}
                />
              </div>

              <div className="customization-section">
                <div className="custom-group">
                  <label>肤色</label>
                  <div className="color-options">
                    {Object.entries(skinColors).map(([key, color]) => (
                      <button
                        key={key}
                        className={`color-btn ${skinColor === color ? 'active' : ''}`}
                        style={{ backgroundColor: color }}
                        onClick={() => setSkinColor(color)}
                        title={key}
                      />
                    ))}
                  </div>
                </div>

                <div className="custom-group">
                  <label>发色</label>
                  <div className="color-options">
                    {Object.entries(hairColors).map(([key, color]) => (
                      <button
                        key={key}
                        className={`color-btn ${hairColor === color ? 'active' : ''}`}
                        style={{ backgroundColor: color }}
                        onClick={() => setHairColor(color)}
                        title={key}
                      />
                    ))}
                  </div>
                </div>

                <div className="custom-group">
                  <label>发型</label>
                  <div className="style-options">
                    {[0, 1, 2, 3].map((style) => (
                      <button
                        key={style}
                        className={`style-btn ${hairStyle === style ? 'active' : ''}`}
                        onClick={() => setHairStyle(style)}
                      >
                        样式 {style + 1}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="custom-group">
                  <label>表情</label>
                  <div className="style-options">
                    {[0, 1, 2].map((style) => (
                      <button
                        key={style}
                        className={`style-btn ${faceStyle === style ? 'active' : ''}`}
                        onClick={() => setFaceStyle(style)}
                      >
                        {style === 0 && '😊 微笑'}
                        {style === 1 && '😄 大笑'}
                        {style === 2 && '😐 严肃'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="step-content">
            <h2>输入角色名</h2>
            <div className="name-input-section">
              <div className="final-preview">
                <CharacterAvatar
                  race={race}
                  gender={gender}
                  skinColor={skinColor}
                  hairColor={hairColor}
                  hairStyle={hairStyle}
                  faceStyle={faceStyle}
                  size={250}
                  showAnimation={true}
                />
                <div className="character-info">
                  <div className="info-item">
                    <span className="info-label">人种:</span>
                    <span className="info-value">{getRaceName(race)}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">性别:</span>
                    <span className="info-value">{gender === Gender.MALE ? '男性' : '女性'}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">门派:</span>
                    <span className="info-value sect-locked">
                      🔒 15级解锁
                    </span>
                  </div>
                  <div className="sect-hint">
                    💡 达到15级后，可根据人种选择门派
                  </div>
                </div>
              </div>

              <div className="name-input-area">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="请输入角色名（2-8个字符）"
                  maxLength={8}
                  className="name-input"
                />
                {error && <div className="error-message">{error}</div>}
                <div className="name-hint">
                  角色名将永久保存，请谨慎选择
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="character-create-page">
      <div className="create-header">
        <h1>🎮 创建角色</h1>
        <div className="step-indicator">
          {[
            { num: 1, label: '人种' },
            { num: 2, label: '性别' },
            { num: 3, label: '外观' },
            { num: 4, label: '名字' },
          ].map((s) => (
            <div key={s.num} className={`step-item ${step >= s.num ? 'active' : ''}`}>
              <div className="step-dot">{s.num}</div>
              <div className="step-label">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="create-content">
        {renderStep()}
      </div>

      <div className="create-footer">
        {step > 1 && (
          <button
            className="nav-btn prev-btn"
            onClick={() => setStep(step - 1)}
          >
            ← 上一步
          </button>
        )}

        {step < 4 && (
          <button
            className="nav-btn next-btn"
            onClick={() => setStep(step + 1)}
          >
            下一步 →
          </button>
        )}

        {step === 4 && (
          <button
            className="nav-btn create-btn"
            onClick={handleCreateCharacter}
            disabled={loading || !name.trim()}
          >
            {loading ? '创建中...' : '✨ 创建角色'}
          </button>
        )}
      </div>
    </div>
  );
}
