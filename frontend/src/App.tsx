
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
} from 'react-router-dom'

import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/MainLayout'
import AuthPage from './pages/AuthPage'

import Dashboard from './pages/Dashboard'
import SkillAnalysis from './pages/SkillAnalysis'
import SkillGaps from './pages/SkillGaps'
import LearningMissions from './pages/LearningMissions'
import MissionWorkspace from './pages/MissionWorkspace'
import Portfolio from './pages/Portfolio'
import PublicPortfolio from './pages/PublicPortfolio'
import Careers from './pages/Careers'

function ProtectedRoutes() {
  const { session, loading } = useAuth()

  if (loading) {
    return <div className="auth-loading">Loading SkillBridge...</div>
  }

  if (!session) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/p/:slug" element={<PublicPortfolio />} />

      <Route path="/login" element={<AuthPage />} />

      <Route element={<ProtectedRoutes />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/analysis" element={<SkillAnalysis />} />
          <Route path="/skill-gaps" element={<SkillGaps />} />
          <Route path="/missions" element={<LearningMissions />} />
          <Route path="/mission/:id" element={<MissionWorkspace />} />
          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="/careers" element={<Careers />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
