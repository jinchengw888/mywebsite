import { useNavigate } from 'react-router-dom'
import { useGetPetsQuery, useActivatePetMutation } from '../store/api'
import './PetPage.css'

export default function PetPage() {
  const navigate = useNavigate()
  const { data: pets, isLoading } = useGetPetsQuery(null)
  const [activatePet, { isLoading: isActivating }] = useActivatePetMutation()

  const handleActivate = async (petId: string) => {
    try {
      await activatePet({ petId }).unwrap()
      alert('宠物已设为出战')
    } catch (err) {
      console.error('Failed to activate pet:', err)
      alert('设置失败')
    }
  }

  if (isLoading) {
    return (
      <div className="pet-page">
        <div className="loading">加载中...</div>
      </div>
    )
  }

  return (
    <div className="pet-page">
      <div className="pet-header">
        <h1>宠物</h1>
        <button onClick={() => navigate('/city')} className="back-btn">
          返回主城
        </button>
      </div>

      <div className="pet-content">
        <div className="pets-grid">
          {pets && pets.length > 0 ? (
            pets.map((pet: any) => (
              <div key={pet._id} className="pet-card">
                <div className="pet-icon">🐾</div>
                <h3 className="pet-name">{pet.name}</h3>
                <div className="pet-info">
                  <p>等级: {pet.level}</p>
                  <p>类型: {pet.type}</p>
                  <p>稀有度: {pet.rarity}</p>
                </div>
                <div className="pet-stats">
                  <div className="stat">
                    <span>HP:</span>
                    <span>{pet.hp}/{pet.maxHp}</span>
                  </div>
                  <div className="stat">
                    <span>攻击:</span>
                    <span>{pet.atk}</span>
                  </div>
                  <div className="stat">
                    <span>防御:</span>
                    <span>{pet.def}</span>
                  </div>
                </div>
                <button
                  className="activate-btn"
                  onClick={() => handleActivate(pet._id)}
                  disabled={isActivating}
                >
                  {isActivating ? '设置中...' : '设为出战'}
                </button>
              </div>
            ))
          ) : (
            <div className="empty-message">
              <p>暂无宠物</p>
              <p className="hint">完成战斗后有机会捕获宠物</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
