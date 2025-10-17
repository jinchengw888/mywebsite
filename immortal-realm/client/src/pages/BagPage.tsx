import { useNavigate } from 'react-router-dom'
import { useGetInventoryQuery } from '../store/api'
import './BagPage.css'

export default function BagPage() {
  const navigate = useNavigate()
  const { data: inventory, isLoading } = useGetInventoryQuery(null)

  if (isLoading) {
    return (
      <div className="bag-page">
        <div className="loading">加载中...</div>
      </div>
    )
  }

  return (
    <div className="bag-page">
      <div className="bag-header">
        <h1>背包</h1>
        <button onClick={() => navigate('/city')} className="back-btn">
          返回主城
        </button>
      </div>

      <div className="bag-content">
        <div className="section">
          <h2>物品</h2>
          <div className="items-grid">
            {inventory?.items && inventory.items.length > 0 ? (
              inventory.items.map((item: any, index: number) => (
                <div key={index} className="item-card">
                  <div className="item-icon">📦</div>
                  <div className="item-name">{item.itemId}</div>
                  <div className="item-quantity">x{item.quantity}</div>
                </div>
              ))
            ) : (
              <div className="empty-message">暂无物品</div>
            )}
          </div>
        </div>

        <div className="section">
          <h2>装备</h2>
          <div className="items-grid">
            {inventory?.equipments && inventory.equipments.length > 0 ? (
              inventory.equipments.map((equip: any, index: number) => (
                <div key={index} className="item-card equipment">
                  <div className="item-icon">⚔️</div>
                  <div className="item-name">{equip.name}</div>
                  <div className="item-level">+{equip.enhanceLevel || 0}</div>
                </div>
              ))
            ) : (
              <div className="empty-message">暂无装备</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
