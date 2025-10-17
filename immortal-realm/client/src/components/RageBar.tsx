import './RageBar.css';

interface RageBarProps {
  current: number;
  max: number;
  onUltimate?: () => void;
  canUseUltimate?: boolean;
}

export function RageBar({ current, max, onUltimate, canUseUltimate = false }: RageBarProps) {
  const percentage = (current / max) * 100;
  const isFull = current >= max;

  return (
    <div className="rage-bar-container">
      <div className="rage-label">怒气</div>
      
      <div className="rage-bar-wrapper">
        <div className={`rage-bar ${isFull ? 'full' : ''}`}>
          <div
            className="rage-fill"
            style={{ width: `${percentage}%` }}
          />
          <div className="rage-glow" style={{ width: `${percentage}%` }} />
        </div>
        
        <span className="rage-text">
          {current} / {max}
        </span>
      </div>

      {isFull && canUseUltimate && (
        <button className="ultimate-btn pulse" onClick={onUltimate}>
          ⚡ 必杀技
        </button>
      )}
    </div>
  );
}
