import { useNavigate } from 'react-router-dom';
import './MapView.css';

export default function MapView() {
  const navigate = useNavigate();

  return (
    <div className="map-view">
      <div className="map-container">
        <div style={{
          width: '800px',
          height: '600px',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontSize: '2rem',
          borderRadius: '10px',
        }}>
          <div style={{ textAlign: 'center' }}>
            <h2>🗺️ 地图系统</h2>
            <p style={{ fontSize: '1rem', marginTop: '20px' }}>
              PixiJS 地图系统开发中...
            </p>
            <p style={{ fontSize: '0.9rem', marginTop: '10px', opacity: 0.8 }}>
              功能包括：点击移动、A*寻路、传送点
            </p>
          </div>
        </div>
      </div>
      
      <div className="map-ui">
        <div className="map-controls">
          <button onClick={() => navigate('/city')}>返回城市</button>
          <button onClick={() => navigate('/exorcism')}>降魔任务</button>
          <button onClick={() => navigate('/daily')}>每日任务</button>
        </div>
      </div>
    </div>
  );
}
