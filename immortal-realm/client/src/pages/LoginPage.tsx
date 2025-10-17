import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { useLoginMutation, useRegisterMutation } from '../store/api'
import { setCredentials } from '../store/slices/authSlice'
import './LoginPage.css'

export default function LoginPage() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const [login, { isLoading: isLoginLoading }] = useLoginMutation()
  const [register, { isLoading: isRegisterLoading }] = useRegisterMutation()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    try {
      const result = isLogin
        ? await login({ email, password }).unwrap()
        : await register({ email, password }).unwrap()

      dispatch(setCredentials(result))
      
      // 检查用户是否有角色
      if (result.user?.characters && result.user.characters.length > 0) {
        // 有角色，跳转到城市
        navigate('/city')
      } else {
        // 没有角色，跳转到创建角色页面
        navigate('/create-character')
      }
    } catch (err: any) {
      setError(err.data?.message || '操作失败，请重试')
    }
  }

  return (
    <div className="login-page">
      <div className="login-container">
        <h1 className="title">仙灵纪元</h1>
        <p className="subtitle">Immortal Realm</p>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label>邮箱</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="请输入邮箱"
              required
            />
          </div>

          <div className="form-group">
            <label>密码</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="请输入密码"
              required
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button
            type="submit"
            className="submit-btn"
            disabled={isLoginLoading || isRegisterLoading}
          >
            {isLoginLoading || isRegisterLoading ? '处理中...' : isLogin ? '登录' : '注册'}
          </button>

          <div className="toggle-mode">
            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="toggle-btn"
            >
              {isLogin ? '没有账号？立即注册' : '已有账号？立即登录'}
            </button>
          </div>
        </form>

        <div className="demo-account">
          <p>测试账号：test@immortal.com</p>
          <p>测试密码：Test123456</p>
        </div>
      </div>
    </div>
  )
}
