import React from 'react';
import './LevelProgress.css';

interface LevelProgressProps {
  level: number;
  currentExp: number;
  nextLevelExp: number;
  expProgress: number;
  skillPoints?: number;
  showDetails?: boolean;
}

export const LevelProgress: React.FC<LevelProgressProps> = ({
  level,
  currentExp,
  nextLevelExp,
  expProgress,
  skillPoints = 0,
  showDetails = false,
}) => {
  return (
    <div className="level-progress-container">
      <div className="level-badge">
        <span className="level-label">Lv.</span>
        <span className="level-number">{level}</span>
      </div>

      <div className="exp-bar-container">
        <div className="exp-bar-wrapper">
          <div 
            className="exp-bar-fill" 
            style={{ width: `${Math.min(expProgress, 100)}%` }}
          >
            <div className="exp-bar-shine"></div>
          </div>
          <div className="exp-bar-text">
            {currentExp} / {nextLevelExp}
          </div>
        </div>
        
        {showDetails && (
          <div className="exp-details">
            <span className="exp-percentage">{expProgress.toFixed(1)}%</span>
            {skillPoints > 0 && (
              <span className="skill-points">
                ✨ {skillPoints} 技能点
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

interface LevelUpAnimationProps {
  visible: boolean;
  newLevel: number;
  rewards: {
    coins?: number;
    gems?: number;
    skillPoints?: number;
    items?: any[];
  };
  onClose: () => void;
}

export const LevelUpAnimation: React.FC<LevelUpAnimationProps> = ({
  visible,
  newLevel,
  rewards,
  onClose,
}) => {
  if (!visible) return null;

  return (
    <div className="level-up-overlay" onClick={onClose}>
      <div className="level-up-animation" onClick={(e) => e.stopPropagation()}>
        <div className="level-up-glow"></div>
        <div className="level-up-content">
          <h1 className="level-up-title">恭喜升级！</h1>
          <div className="level-up-number">
            <span className="level-label">Lv.</span>
            <span className="level-value">{newLevel}</span>
          </div>
          
          <div className="level-up-rewards">
            <h3>获得奖励</h3>
            <div className="rewards-grid">
              {rewards.coins && rewards.coins > 0 && (
                <div className="reward-item">
                  <span className="reward-icon">💰</span>
                  <span className="reward-text">金币 +{rewards.coins}</span>
                </div>
              )}
              {rewards.gems && rewards.gems > 0 && (
                <div className="reward-item">
                  <span className="reward-icon">💎</span>
                  <span className="reward-text">仙玉 +{rewards.gems}</span>
                </div>
              )}
              {rewards.skillPoints && rewards.skillPoints > 0 && (
                <div className="reward-item">
                  <span className="reward-icon">✨</span>
                  <span className="reward-text">技能点 +{rewards.skillPoints}</span>
                </div>
              )}
              {rewards.items && rewards.items.length > 0 && (
                rewards.items.map((item, index) => (
                  <div key={index} className="reward-item">
                    <span className="reward-icon">🎁</span>
                    <span className="reward-text">{item.name} x{item.quantity}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          <button className="level-up-close-btn" onClick={onClose}>
            确定
          </button>
        </div>
      </div>
    </div>
  );
};

interface ExpGainFloatingTextProps {
  exp: number;
  x: number;
  y: number;
  onComplete: () => void;
}

export const ExpGainFloatingText: React.FC<ExpGainFloatingTextProps> = ({
  exp,
  x,
  y,
  onComplete,
}) => {
  React.useEffect(() => {
    const timer = setTimeout(onComplete, 2000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div 
      className="exp-gain-floating"
      style={{ left: x, top: y }}
    >
      +{exp} EXP
    </div>
  );
};
