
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

function Careers() {
  return (
    <>
      <p className="welcome-label">EXPLORE YOUR FUTURE</p>
      <h1>Career Paths</h1>

      <div className="content-card">
        <h3>Explore career opportunities</h3>
        <p className="muted">
          Discover career paths based on your skills and interests.
        </p>
      </div>
    </>
  )
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public routes — no login required */}

      <Route path="/p/:slug" element={<PublicPortfolio />} />

      {/* Authentication */}

      <Route path="/login" element={<AuthPage />} />

      {/* Protected student dashboard */}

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
