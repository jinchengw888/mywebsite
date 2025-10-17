import { useEffect, useRef } from 'react'
import { useSelector } from 'react-redux'
import { RootState } from '../store'
import './BattleCanvas.css'

interface BattleCanvasProps {
  battleResult: any
}

export default function BattleCanvas({ battleResult }: BattleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const playbackSpeed = useSelector((state: RootState) => state.battle.playbackSpeed)

  useEffect(() => {
    if (!canvasRef.current || !battleResult) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // 设置画布大小
    canvas.width = 800
    canvas.height = 500

    // 绘制背景
    const drawBackground = () => {
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height)
      gradient.addColorStop(0, '#667eea')
      gradient.addColorStop(1, '#764ba2')
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // 绘制地面
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)'
      ctx.fillRect(0, canvas.height - 50, canvas.width, 50)
    }

    // 绘制单位
    const drawUnit = (x: number, y: number, unit: any, isAlly: boolean) => {
      const size = 60
      const hpBarWidth = 80
      const hpBarHeight = 8

      // 绘制角色圆形
      ctx.fillStyle = isAlly ? '#4CAF50' : '#f44336'
      ctx.beginPath()
      ctx.arc(x, y, size / 2, 0, Math.PI * 2)
      ctx.fill()

      // 绘制名字
      ctx.fillStyle = 'white'
      ctx.font = '14px Arial'
      ctx.textAlign = 'center'
      ctx.fillText(unit.name || 'Unknown', x, y - size / 2 - 15)

      // 绘制血条背景
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)'
      ctx.fillRect(x - hpBarWidth / 2, y + size / 2 + 10, hpBarWidth, hpBarHeight)

      // 绘制血条
      const hpPercent = Math.max(0, unit.hp / unit.maxHp)
      ctx.fillStyle = hpPercent > 0.5 ? '#4CAF50' : hpPercent > 0.2 ? '#FFC107' : '#f44336'
      ctx.fillRect(
        x - hpBarWidth / 2,
        y + size / 2 + 10,
        hpBarWidth * hpPercent,
        hpBarHeight
      )

      // 绘制HP文字
      ctx.fillStyle = 'white'
      ctx.font = '12px Arial'
      ctx.fillText(`${unit.hp}/${unit.maxHp}`, x, y + size / 2 + 30)
    }

    // 主渲染循环
    const render = () => {
      drawBackground()

      // 绘制我方队伍
      const allyTeam = battleResult.finalState?.allyTeam || []
      allyTeam.forEach((unit: any, index: number) => {
        const x = 150
        const y = 150 + index * 120
        drawUnit(x, y, unit, true)
      })

      // 绘制敌方队伍
      const enemyTeam = battleResult.finalState?.enemyTeam || []
      enemyTeam.forEach((unit: any, index: number) => {
        const x = 650
        const y = 150 + index * 120
        drawUnit(x, y, unit, false)
      })

      // 绘制回合信息
      ctx.fillStyle = 'white'
      ctx.font = 'bold 20px Arial'
      ctx.textAlign = 'center'
      ctx.fillText(
        `回合 ${battleResult.result?.totalRounds || 0}`,
        canvas.width / 2,
        30
      )
    }

    render()
  }, [battleResult, playbackSpeed])

  return (
    <div className="battle-canvas-container">
      <canvas ref={canvasRef} className="battle-canvas" />
      {!battleResult && (
        <div className="canvas-placeholder">
          <p>等待战斗开始...</p>
        </div>
      )}
    </div>
  )
}
