import { useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { RootState } from '../store'
import { useSimulateBattleMutation, useFinishBattleMutation } from '../store/api'
import { clearBattle, setPlaying, setPlaybackSpeed } from '../store/slices/battleSlice'
import BattleCanvas from '../components/BattleCanvas'
import './BattlePage.css'

export default function BattlePage() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const battle = useSelector((state: RootState) => state.battle.currentBattle)
  const [simulate, { isLoading: isSimulating }] = useSimulateBattleMutation()
  const [finish, { isLoading: isFinishing }] = useFinishBattleMutation()
  
  const [battleResult, setBattleResult] = useState<any>(null)
  const [showReward, setShowReward] = useState(false)
  const [rewards, setRewards] = useState<any>(null)
  const playbackSpeed = useSelector((state: RootState) => state.battle.playbackSpeed)

  useEffect(() => {
    if (!battle) {
      navigate('/city')
      return
    }

    // 自动开始战斗模拟
    handleSimulate()
  }, [])

  const handleSimulate = async () => {
    if (!battle) return

    try {
      const result = await simulate({
        allyTeam: battle.allyTeam || [],
        enemyTeam: battle.enemyTeam || [],
      }).unwrap()

      setBattleResult(result)
    } catch (err) {
      console.error('Battle simulation failed:', err)
      alert('战斗模拟失败')
    }
  }

  const handleFinish = async () => {
    if (!battle?.battleId) return

    try {
      const result = await finish(battle.battleId).unwrap()
      setRewards(result)
      setShowReward(true)
    } catch (err) {
      console.error('Failed to finish battle:', err)
      alert('结算失败')
    }
  }

  const handleBackToCity = () => {
    dispatch(clearBattle())
    navigate('/city')
  }

  const handleSpeedChange = (speed: number) => {
    dispatch(setPlaybackSpeed(speed))
  }

  if (!battle) {
    return null
  }

  return (
    <div className="battle-page">
      <div className="battle-header">
        <h2>战斗场景</h2>
        <div className="controls">
          <div className="speed-controls">
            <button
              className={playbackSpeed === 1 ? 'active' : ''}
              onClick={() => handleSpeedChange(1)}
            >
              1x
            </button>
            <button
              className={playbackSpeed === 2 ? 'active' : ''}
              onClick={() => handleSpeedChange(2)}
            >
              2x
            </button>
          </div>
        </div>
      </div>

      <div className="battle-content">
        <BattleCanvas battleResult={battleResult} />

        <div className="battle-info">
          {isSimulating && <div className="status">战斗进行中...</div>}
          
          {battleResult && (
            <div className="result-panel">
              <h3>战斗结果</h3>
              <div className={`result ${battleResult.result.winner}`}>
                {battleResult.result.winner === 'ally' ? '🎉 胜利！' : '💀 失败'}
              </div>
              <div className="stats">
                <p>回合数: {battleResult.result.totalRounds}</p>
                {battleResult.statistics && (
                  <>
                    <p>总伤害: {battleResult.statistics.totalDamage}</p>
                    <p>总治疗: {battleResult.statistics.totalHealing}</p>
                  </>
                )}
              </div>

              {battleResult.result.winner === 'ally' && !showReward && (
                <button
                  className="finish-btn"
                  onClick={handleFinish}
                  disabled={isFinishing}
                >
                  {isFinishing ? '结算中...' : '领取奖励'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {showReward && rewards && (
        <div className="reward-modal">
          <div className="modal-content">
            <h2>🎁 战斗奖励</h2>
            
            {rewards.pity && (
              <div className={`pity-status ${rewards.pity.triggered ? 'triggered' : ''}`}>
                {rewards.pity.triggered ? (
                  <div className="pity-triggered">
                    🎉 保底触发！（第 {rewards.pity.before + 1} 抽）
                  </div>
                ) : (
                  <div className="pity-progress">
                    保底进度: {rewards.pity.after} / 10
                  </div>
                )}
              </div>
            )}

            {rewards.rewards && (
              <div className="rewards-list">
                <h3>获得物品：</h3>
                {rewards.rewards.items?.map((item: any, index: number) => (
                  <div key={index} className={`reward-item ${item.rarity}`}>
                    <span className="item-name">{item.itemId}</span>
                    <span className="item-quantity">x{item.quantity}</span>
                  </div>
                ))}
              </div>
            )}

            <button className="back-btn" onClick={handleBackToCity}>
              返回主城
            </button>
          </div>
        </div>
      )}

      {!showReward && battleResult && (
        <button className="back-btn-fixed" onClick={handleBackToCity}>
          返回主城
        </button>
      )}
    </div>
  )
}
