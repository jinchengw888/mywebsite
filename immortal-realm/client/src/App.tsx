import { Routes, Route, Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { RootState } from './store'
import LoginPage from './pages/LoginPage'
import CharacterCreationPage from './pages/CharacterCreationPage'
import GameMainPage from './pages/GameMainPage'
import CharacterSpriteDemo from './pages/CharacterSpriteDemo'
import QuickTest from './pages/QuickTest'
import BattlePage from './pages/BattlePage'
import BagPage from './pages/BagPage'
import PetPage from './pages/PetPage'
import ExorcismPage from './pages/ExorcismPage'
import DailyPage from './pages/DailyPage'

function App() {
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated)

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/create-character"
        element={isAuthenticated ? <CharacterCreationPage /> : <Navigate to="/login" />}
      />
      <Route
        path="/game"
        element={isAuthenticated ? <GameMainPage /> : <Navigate to="/login" />}
      />
      <Route
        path="/battle"
        element={isAuthenticated ? <BattlePage /> : <Navigate to="/login" />}
      />
      <Route
        path="/bag"
        element={isAuthenticated ? <BagPage /> : <Navigate to="/login" />}
      />
      <Route
        path="/pet"
        element={isAuthenticated ? <PetPage /> : <Navigate to="/login" />}
      />
      <Route
        path="/exorcism"
        element={isAuthenticated ? <ExorcismPage /> : <Navigate to="/login" />}
      />
      <Route
        path="/daily"
        element={isAuthenticated ? <DailyPage /> : <Navigate to="/login" />}
      />
      <Route
        path="/sprite-demo"
        element={<CharacterSpriteDemo />}
      />
      <Route
        path="/test"
        element={<QuickTest />}
      />
      <Route path="/" element={<Navigate to={isAuthenticated ? "/game" : "/login"} />} />
    </Routes>
  )
}

export default App
