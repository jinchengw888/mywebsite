import { useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { useGetProfileQuery, useStartInstanceMutation } from '../store/api'
import { logout } from '../store/slices/authSlice'
import { setBattle } from '../store/slices/battleSlice'
import './CityPage.css'

export default function CityPage() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { data: profile, isLoading } = useGetProfileQuery(null)
  const [startInstance, { isLoading: isStarting }] = useStartInstanceMutation()

  const handleLogout = () => {
    dispatch(logout())
    navigate('/login')
  }

  const handleStartBattle = async () => {
    try {
      const result = await startInstance('demon_cave_1').unwrap()
      dispatch(setBattle(result))
      navigate('/battle')
    } catch (err) {
      console.error('Failed to start battle:', err)
      alert('启动战斗失败')
    }
  }

  if (isLoading) {
    return (
      <div className="city-page">
        <div className="loading">加载中...</div>
      </div>
    )
  }

  return (
    <div className="city-page">
      <div className="city-header">
        <h1>仙灵主城</h1>
        <button onClick={handleLogout} className="logout-btn">
          登出
        </button>
      </div>

      <div className="city-content">
        <div className="character-info">
          <h2>角色信息</h2>
          <div className="info-grid">
            <div className="info-item">
              <span className="label">邮箱：</span>
              <span className="value">{profile?.user?.email}</span>
            </div>
            <div className="info-item">
              <span className="label">角色：</span>
              <span className="value">{profile?.user?.characters?.length || 0} 个</span>
            </div>
          </div>
        </div>

        <div className="action-grid">
          <button
            className="action-btn battle-btn"
            onClick={handleStartBattle}
            disabled={isStarting}
          >
            <div className="btn-icon">⚔️</div>
            <div className="btn-label">捉鬼副本</div>
            <div className="btn-desc">挑战妖魔，获取奖励</div>
          </button>

          <button className="action-btn" onClick={() => navigate('/bag')}>
            <div className="btn-icon">🎒</div>
            <div className="btn-label">背包</div>
            <div className="btn-desc">查看物品和装备</div>
          </button>

          <button className="action-btn" onClick={() => navigate('/pet')}>
            <div className="btn-icon">🐾</div>
            <div className="btn-label">宠物</div>
            <div className="btn-desc">管理你的宠物</div>
          </button>

          <button className="action-btn" disabled>
            <div className="btn-icon">📜</div>
            <div className="btn-label">任务</div>
            <div className="btn-desc">查看日常任务</div>
          </button>
        </div>

        <div className="tips">
          <h3>💡 游戏提示</h3>
          <ul>
            <li>点击"捉鬼副本"开始战斗</li>
            <li>战斗胜利后可获得装备和道具</li>
            <li>每10次掉落必出蓝品（保底机制）</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
