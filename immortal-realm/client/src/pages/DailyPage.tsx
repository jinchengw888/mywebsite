import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './DailyPage.css';

interface DailyProgress {
  wildKills: number;
  wildKillsRewarded: boolean;
  rewards?: {
    exp: number;
    coins: number;
    items: Array<{ itemId: string; quantity: number }>;
  };
}

export default function DailyPage() {
  const navigate = useNavigate();
  const [progress, setProgress] = useState<DailyProgress | null>(null);

  useEffect(() => {
    fetchProgress();
  }, []);

  const fetchProgress = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch('http://localhost:3000/api/daily/progress', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json();
      setProgress(data);
    } catch (error) {
      console.error('获取进度失败:', error);
    }
  };

  const claimReward = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch('http://localhost:3000/api/daily/claim-reward', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (result.success) {
        alert(`领取成功！\n经验: ${result.reward.exp}\n金币: ${result.reward.coins}`);
        fetchProgress();
      } else {
        alert(result.reason);
      }
    } catch (error) {
      console.error('领取奖励失败:', error);
    }
  };

  if (!progress) {
    return <div className="daily-page loading">加载中...</div>;
  }

  const percentage = (progress.wildKills / 50) * 100;
  const canClaim = progress.wildKills >= 50 && !progress.wildKillsRewarded;

  return (
    <div className="daily-page">
      <div className="daily-header">
        <h1>每日任务</h1>
        <p className="subtitle">击杀50只野外怪物，获得丰厚奖励</p>
      </div>

      <div className="progress-section">
        <div className="progress-card">
          <h2>野外击杀进度</h2>

          <div className="kill-counter">
            <span className="current">{progress.wildKills}</span>
            <span className="separator">/</span>
            <span className="target">50</span>
          </div>

          <div className="progress-bar-container">
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${percentage}%` }}
              />
            </div>
            <span className="percentage">{Math.floor(percentage)}%</span>
          </div>

          {progress.wildKills >= 50 && (
            <div className="completed-message">
              ✅ 任务已完成！
            </div>
          )}
        </div>
      </div>

      <div className="rewards-section">
        <h2>任务奖励</h2>
        <div className="rewards-grid">
          <div className="reward-card">
            <div className="reward-icon">⭐</div>
            <div className="reward-name">经验</div>
            <div className="reward-value">1000</div>
          </div>

          <div className="reward-card">
            <div className="reward-icon">💰</div>
            <div className="reward-name">金币</div>
            <div className="reward-value">500</div>
          </div>

          <div className="reward-card">
            <div className="reward-icon">🧪</div>
            <div className="reward-name">中型生命药水</div>
            <div className="reward-value">×5</div>
          </div>

          <div className="reward-card">
            <div className="reward-icon">💙</div>
            <div className="reward-name">中型法力药水</div>
            <div className="reward-value">×5</div>
          </div>

          <div className="reward-card">
            <div className="reward-icon">💊</div>
            <div className="reward-name">经验丹</div>
            <div className="reward-value">×2</div>
          </div>
        </div>

        {progress.wildKillsRewarded && (
          <div className="claimed-badge">
            ✓ 今日奖励已领取
          </div>
        )}
      </div>

      <div className="action-buttons">
        <button
          className="claim-btn"
          onClick={claimReward}
          disabled={!canClaim}
        >
          {progress.wildKillsRewarded
            ? '已领取'
            : canClaim
            ? '领取奖励'
            : `还需击杀 ${50 - progress.wildKills} 只`}
        </button>

        <button className="back-btn" onClick={() => navigate('/city')}>
          返回城市
        </button>
      </div>

      <div className="tips-section">
        <h3>💡 提示</h3>
        <ul>
          <li>在野外地图击杀怪物计入进度</li>
          <li>降魔任务的怪物不计入</li>
          <li>每日凌晨5点重置</li>
          <li>完成后记得领取奖励</li>
        </ul>
      </div>
    </div>
  );
}
