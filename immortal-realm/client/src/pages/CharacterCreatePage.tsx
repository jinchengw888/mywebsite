import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetSectsQuery } from '../store/api';
import './CharacterCreatePage.css';

type Race = 'mortal' | 'celestial' | 'demon';
type Gender = 'male' | 'female';

interface Appearance {
  hairStyle: number;
  hairColor: string;
  faceStyle: number;
}

export default function CharacterCreatePage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: 种族, 2: 性别, 3: 门派, 4: 外观, 5: 名字
  const [race, setRace] = useState<Race>('mortal');
  const [gender, setGender] = useState<Gender>('male');
  const [sect, setSect] = useState('');
  const [name, setName] = useState('');
  const [appearance, setAppearance] = useState<Appearance>({
    hairStyle: 1,
    hairColor: '#000000',
    faceStyle: 1,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { data: sectsData } = useGetSectsQuery(undefined);

  // 筛选当前种族的门派
  const availableSects = sectsData?.data?.filter((s: any) => {
    // 根据种族筛选门派
    if (race === 'mortal') {
      return ['jianxin', 'wudang', 'shaolin', 'emei', 'tangmen', 'beggars'].includes(s.id);
    } else if (race === 'celestial') {
      return ['tianxuan', 'lingyin'].includes(s.id);
    } else {
      return ['youming'].includes(s.id);
    }
  }) || [];

  const handleCreateCharacter = async () => {
    if (!name.trim()) {
      setError('请输入角色名');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch('http://localhost:3000/api/character/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          name,
          race,
          gender,
          sect,
          appearance: {
            bodyType: `${race}_${gender}`,
            ...appearance,
          },
        }),
      });

      const result = await response.json();

      if (response.ok) {
        // 创建成功，跳转到城市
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

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="step-content">
            <h2>选择种族</h2>
            <div className="race-grid">
              <div
                className={`race-card ${race === 'mortal' ? 'selected' : ''}`}
                onClick={() => setRace('mortal')}
              >
                <div className="race-icon">👤</div>
                <h3>凡民</h3>
                <p>平凡之身，修炼武道</p>
                <div className="race-sects">
                  门派: 剑心、武当、少林、峨眉、唐门、丐帮
                </div>
              </div>

              <div
                className={`race-card ${race === 'celestial' ? 'selected' : ''}`}
                onClick={() => setRace('celestial')}
              >
                <div className="race-icon">✨</div>
                <h3>上仙</h3>
                <p>天赋异禀，修炼仙法</p>
                <div className="race-sects">
                  门派: 天玄宗、灵音阁
                </div>
              </div>

              <div
                className={`race-card ${race === 'demon' ? 'selected' : ''}`}
                onClick={() => setRace('demon')}
              >
                <div className="race-icon">😈</div>
                <h3>地魔</h3>
                <p>魔族血统，修炼魔功</p>
                <div className="race-sects">
                  门派: 幽冥殿
                </div>
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="step-content">
            <h2>选择性别</h2>
            <div className="gender-grid">
              <div
                className={`gender-card ${gender === 'male' ? 'selected' : ''}`}
                onClick={() => setGender('male')}
              >
                <div className="gender-icon">♂</div>
                <h3>男性</h3>
              </div>

              <div
                className={`gender-card ${gender === 'female' ? 'selected' : ''}`}
                onClick={() => setGender('female')}
              >
                <div className="gender-icon">♀</div>
                <h3>女性</h3>
              </div>
            </div>

            <div className="preview-area">
              <h3>角色预览</h3>
              <div className="character-preview">
                <img
                  src={`/assets/characters/${race}_${gender}.svg`}
                  alt="角色预览"
                  className="preview-image"
                />
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="step-content">
            <h2>选择门派</h2>
            <div className="sect-grid">
              {availableSects.map((s: any) => (
                <div
                  key={s.id}
                  className={`sect-card ${sect === s.id ? 'selected' : ''}`}
                  onClick={() => setSect(s.id)}
                >
                  <div className="sect-icon">{s.icon}</div>
                  <h3>{s.name}</h3>
                  <p className="sect-type">{s.type}</p>
                  <p className="sect-desc">{s.description}</p>
                  <div className="sect-ultimate">
                    <strong>必杀技:</strong> {s.ultimateSkill?.name}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 4:
        return (
          <div className="step-content">
            <h2>自定义外观</h2>
            <div className="appearance-editor">
              <div className="preview-section">
                <img
                  src={`/assets/characters/${race}_${gender}.svg`}
                  alt="角色预览"
                  className="large-preview"
                />
              </div>

              <div className="customization-section">
                <div className="custom-group">
                  <label>发型</label>
                  <div className="style-options">
                    {[1, 2, 3].map((style) => (
                      <button
                        key={style}
                        className={appearance.hairStyle === style ? 'active' : ''}
                        onClick={() => setAppearance({ ...appearance, hairStyle: style })}
                      >
                        样式 {style}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="custom-group">
                  <label>发色</label>
                  <div className="color-options">
                    {['#000000', '#8B4513', '#FFD700', '#FF0000', '#0000FF'].map((color) => (
                      <button
                        key={color}
                        className={`color-btn ${appearance.hairColor === color ? 'active' : ''}`}
                        style={{ backgroundColor: color }}
                        onClick={() => setAppearance({ ...appearance, hairColor: color })}
                      />
                    ))}
                  </div>
                </div>

                <div className="custom-group">
                  <label>脸型</label>
                  <div className="style-options">
                    {[1, 2, 3].map((style) => (
                      <button
                        key={style}
                        className={appearance.faceStyle === style ? 'active' : ''}
                        onClick={() => setAppearance({ ...appearance, faceStyle: style })}
                      >
                        样式 {style}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="step-content">
            <h2>输入角色名</h2>
            <div className="name-input-section">
              <div className="final-preview">
                <img
                  src={`/assets/characters/${race}_${gender}.svg`}
                  alt="最终预览"
                  className="final-preview-image"
                />
                <div className="character-info">
                  <p><strong>种族:</strong> {race === 'mortal' ? '凡民' : race === 'celestial' ? '上仙' : '地魔'}</p>
                  <p><strong>性别:</strong> {gender === 'male' ? '男' : '女'}</p>
                  <p><strong>门派:</strong> {availableSects.find((s: any) => s.id === sect)?.name}</p>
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
        <h1>创建角色</h1>
        <div className="step-indicator">
          {[1, 2, 3, 4, 5].map((s) => (
            <div key={s} className={`step-dot ${step >= s ? 'active' : ''}`}>
              {s}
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
            上一步
          </button>
        )}

        {step < 5 && (
          <button
            className="nav-btn next-btn"
            onClick={() => setStep(step + 1)}
            disabled={
              (step === 1 && !race) ||
              (step === 2 && !gender) ||
              (step === 3 && !sect)
            }
          >
            下一步
          </button>
        )}

        {step === 5 && (
          <button
            className="nav-btn create-btn"
            onClick={handleCreateCharacter}
            disabled={loading || !name.trim()}
          >
            {loading ? '创建中...' : '创建角色'}
          </button>
        )}
      </div>
    </div>
  );
}
