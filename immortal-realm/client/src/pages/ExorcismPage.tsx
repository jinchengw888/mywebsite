import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './ExorcismPage.css';

interface ExorcismProgress {
  completedRounds: number;
  currentRoundBattles: number;
  isCompleted: boolean;
  rewards: Array<{
    round: number;
    exp: number;
    coins: number;
    items: Array<{ itemId: string; quantity: number }>;
  }>;
}

export default function ExorcismPage() {
  const navigate = useNavigate();
  const [progress, setProgress] = useState<ExorcismProgress | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProgress();
  }, []);

  const fetchProgress = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch('http://localhost:3000/api/exorcism/progress', {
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

  const startBattle = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch('http://localhost:3000/api/exorcism/start', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ characterLevel: 10 }), // 应该从角色数据获取
      });

      const result = await response.json();

      if (result.canStart) {
        // 进入战斗，传递怪物数据
        navigate('/battle', {
          state: {
            monsters: result.monsters,
            battleType: 'exorcism',
            round: result.round,
            battle: result.battle,
          },
        });
      } else {
        alert(result.reason);
      }
    } catch (error) {
      console.error('开始战斗失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const claimReward = async (round: number) => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch('http://localhost:3000/api/exorcism/claim-reward', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ round }),
      });

      const result = await response.json();

      if (result.success) {
        alert(`领取成功！获得 ${result.reward.exp} 经验和 ${result.reward.coins} 金币`);
        fetchProgress(); // 刷新进度
      } else {
        alert(result.reason);
      }
    } catch (error) {
      console.error('领取奖励失败:', error);
    }
  };

  if (!progress) {
    return <div className="exorcism-page loading">加载中...</div>;
  }

  const currentRound = progress.completedRounds + 1;
  const canStartBattle = !progress.isCompleted && progress.currentRoundBattles < 10;

  return (
    <div className="exorcism-page">
      <div className="exorcism-header">
        <h1>降魔任务</h1>
        <p className="subtitle">每日3轮，每轮10场战斗，经验金币翻倍奖励</p>
      </div>

      <div className="progress-display">
        <div className="progress-card">
          <h3>今日进度</h3>
          <div className="progress-stats">
            <div className="stat">
              <span className="label">已完成轮数</span>
              <span className="value">{progress.completedRounds} / 3</span>
            </div>
            <div className="stat">
              <span className="label">当前轮次战斗</span>
              <span className="value">{progress.currentRoundBattles} / 10</span>
            </div>
          </div>

          {progress.isCompleted && (
            <div className="completed-badge">✅ 今日已完成</div>
          )}
        </div>
      </div>

      <div className="rounds-container">
        {[1, 2, 3].map((round) => {
          const isCompleted = progress.completedRounds >= round;
          const isCurrent = currentRound === round;
          const reward = progress.rewards?.find((r) => r.round === round);
          const baseExp = 500 * Math.pow(2, round - 1);
          const baseCoins = 200 * Math.pow(2, round - 1);

          return (
            <div
              key={round}
              className={`round-card ${isCompleted ? 'completed' : ''} ${isCurrent ? 'current' : ''}`}
            >
              <div className="round-header">
                <h3>第 {round} 轮</h3>
                {isCompleted && <span className="check-mark">✓</span>}
              </div>

              <div className="round-rewards">
                <div className="reward-item">
                  <span className="icon">⭐</span>
                  <span className="text">经验: {baseExp}</span>
                </div>
                <div className="reward-item">
                  <span className="icon">💰</span>
                  <span className="text">金币: {baseCoins}</span>
                </div>
                <div className="reward-item">
                  <span className="icon">🎁</span>
                  <span className="text">物品奖励</span>
                </div>
              </div>

              {isCompleted && !reward && (
                <button
                  className="claim-btn"
                  onClick={() => claimReward(round)}
                >
                  领取奖励
                </button>
              )}

              {reward && (
                <div className="claimed-badge">已领取</div>
              )}

              {isCurrent && !isCompleted && (
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${(progress.currentRoundBattles / 10) * 100}%` }}
                  />
                  <span className="progress-text">
                    {progress.currentRoundBattles} / 10
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="action-area">
        <button
          className="start-battle-btn"
          onClick={startBattle}
          disabled={!canStartBattle || loading}
        >
          {loading ? '准备中...' : canStartBattle ? '开始战斗' : '今日已完成'}
        </button>

        <button className="back-btn" onClick={() => navigate('/city')}>
          返回城市
        </button>
      </div>

      <div className="tips">
        <h4>💡 提示</h4>
        <ul>
          <li>每轮完成10场战斗后可领取奖励</li>
          <li>第2轮奖励翻倍，第3轮再翻倍</li>
          <li>每日凌晨5点重置</li>
          <li>战败不计入进度</li>
        </ul>
      </div>
    </div>
  );
}
