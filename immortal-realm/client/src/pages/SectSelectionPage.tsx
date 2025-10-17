import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { sects, getSectsByRace, canChooseSect } from '../data/races';
import './SectSelectionPage.css';

interface SectSelectionPageProps {
  characterRace: string;
  characterLevel: number;
}

export default function SectSelectionPage({ characterRace, characterLevel }: SectSelectionPageProps) {
  const navigate = useNavigate();
  const [selectedSect, setSelectedSect] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const availableSects = getSectsByRace(characterRace);
  const canChoose = canChooseSect(characterLevel);

  const handleSelectSect = async () => {
    if (!selectedSect) {
      setError('请选择一个门派');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch('http://localhost:3000/api/character/select-sect', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          sectId: selectedSect,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        navigate('/city');
      } else {
        setError(result.message || '选择门派失败');
      }
    } catch (err) {
      setError('网络错误，请重试');
    } finally {
      setLoading(false);
    }
  };

  if (!canChoose) {
    return (
      <div className="sect-selection-page">
        <div className="locked-message">
          <div className="lock-icon">🔒</div>
          <h2>门派系统未解锁</h2>
          <p>需要达到 <strong>15级</strong> 才能选择门派</p>
          <p className="current-level">当前等级: {characterLevel}</p>
          <p className="level-hint">继续冒险升级吧！</p>
          <button className="back-btn" onClick={() => navigate('/city')}>
            返回城市
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="sect-selection-page">
      <div className="sect-header">
        <h1>⚔️ 选择门派</h1>
        <p className="sect-subtitle">根据你的人种，以下门派向你敞开大门</p>
      </div>

      <div className="sect-grid">
        {availableSects.map((sect) => (
          <div
            key={sect.id}
            className={`sect-card ${selectedSect === sect.id ? 'selected' : ''}`}
            onClick={() => setSelectedSect(sect.id)}
          >
            <div className="sect-icon-large">{sect.icon}</div>
            <h3>{sect.name}</h3>
            <p className="sect-description">{sect.description}</p>

            <div className="sect-features">
              <h4>门派特色</h4>
              <div className="feature-list">
                {sect.features.map((feature, index) => (
                  <div key={index} className="feature-badge">
                    {feature}
                  </div>
                ))}
              </div>
            </div>

            <div className="sect-skills">
              <h4>核心技能</h4>
              <div className="skill-list">
                {sect.skills.map((skill, index) => (
                  <div key={index} className="skill-item">
                    ⚡ {skill}
                  </div>
                ))}
              </div>
            </div>

            {selectedSect === sect.id && (
              <div className="selected-indicator">
                ✓ 已选择
              </div>
            )}
          </div>
        ))}
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="sect-footer">
        <button
          className="cancel-btn"
          onClick={() => navigate('/city')}
        >
          稍后选择
        </button>
        <button
          className="confirm-btn"
          onClick={handleSelectSect}
          disabled={!selectedSect || loading}
        >
          {loading ? '加入中...' : '加入门派'}
        </button>
      </div>

      <div className="sect-warning">
        ⚠️ 门派选择后将无法更改，请谨慎选择！
      </div>
    </div>
  );
}
