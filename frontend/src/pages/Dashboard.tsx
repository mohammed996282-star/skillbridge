
import { useCallback, useEffect, useState } from 'react'
import {
  Brain,
  Target,
  Award,
  Briefcase,
  Bell,
  ArrowUpRight,
  TrendingUp,
  CheckCircle2,
  Clock3,
  Sparkles,
  Zap,
  Code2,
  Flame,
  ChevronRight,
  Database,
  Palette,
  BookOpen,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { loadStudentData } from '../lib/studentData'
import '../App.css'

type Mission = {
  title: string
  description: string
  skill: string
  duration: string
  steps: string[]
}

type Analysis = {
  readinessScore: number
  strengths: string[]
  gaps: {
    skill: string
    currentLevel: number
    targetLevel: number
    reason: string
  }[]
  missions: Mission[]
  advice: string
}

function Dashboard() {
  const navigate = useNavigate()
  const { session } = useAuth()

  // Get the registered student's name from Supabase Auth
  const metadata = session?.user?.user_metadata ?? {}

  const studentName =
    [
      metadata.full_name,
      metadata.name,
      metadata.display_name,
      metadata.first_name,
    ].find(
      value =>
        typeof value === 'string' &&
        value.trim().length > 0
    )?.trim() ||
    session?.user?.email?.split('@')[0] ||
    'Student'

  const avatarInitial = studentName.charAt(0).toUpperCase()

  const [analysis, setAnalysis] = useState<Analysis | null>(null)
  const [progress, setProgress] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const loadDashboard = useCallback(async () => {
    try {
      setLoadError('')

      const data = await loadStudentData()

      const savedAnalysis = data.analysis
      const savedProgress = data.workspaceProgress

      if (savedAnalysis && typeof savedAnalysis === 'object') {
        const parsed = savedAnalysis as Analysis

        setAnalysis({
          ...parsed,
          strengths: Array.isArray(parsed.strengths)
            ? parsed.strengths
            : [],
          gaps: Array.isArray(parsed.gaps)
            ? parsed.gaps
            : [],
          missions: Array.isArray(parsed.missions)
            ? parsed.missions
            : [],
        })
      } else {
        setAnalysis(null)
      }

      setProgress(
        savedProgress && typeof savedProgress === 'object'
          ? savedProgress as Record<string, number>
          : {}
      )
    } catch (error) {
      console.error('Dashboard data loading failed:', error)
      setLoadError(
        'Unable to load your dashboard data. Please refresh.'
      )
      setAnalysis(null)
      setProgress({})
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDashboard()

    window.addEventListener('focus', loadDashboard)

    return () => {
      window.removeEventListener('focus', loadDashboard)
    }
  }, [loadDashboard])

  const missions = analysis?.missions || []
  const gaps = analysis?.gaps || []
  const strengths = analysis?.strengths || []

  const getProgress = (index: number) =>
    Math.min(100, Math.max(0, progress[String(index)] || 0))

  const completedMissions = missions.filter(
    (_, index) => getProgress(index) === 100
  ).length

  const activeMissions = missions.filter(
    (_, index) =>
      getProgress(index) > 0 && getProgress(index) < 100
  ).length

  const identifiedSkills = new Set([
    ...strengths,
    ...gaps.map(gap => gap.skill),
  ]).size

  const continueMissions = missions
    .map((mission, index) => ({
      mission,
      index,
      progress: getProgress(index),
    }))
    .filter(item => item.progress < 100)
    .slice(0, 2)

  const recentAchievements = missions
    .map((mission, index) => ({ mission, index }))
    .filter(item => getProgress(item.index) === 100)
    .slice(0, 3)

  const getIcon = (skill: string) => {
    const value = skill.toLowerCase()

    if (value.includes('database') || value.includes('sql')) {
      return Database
    }

    if (value.includes('design') || value.includes('ui')) {
      return Palette
    }

    if (value.includes('ai') || value.includes('machine')) {
      return Brain
    }

    return Code2
  }

  if (loading) {
    return (
      <div className="auth-loading">
        Loading your dashboard...
      </div>
    )
  }

  return (
    <>
      {loadError && (
        <div className="content-card">
          <p>{loadError}</p>
          <button onClick={loadDashboard}>
            Try again
          </button>
        </div>
      )}

      {/* DASHBOARD HEADER */}
      <header className="dashboard-header">
        <div>
          <p className="welcome-label">
            YOUR PERSONAL CAREER SPACE
          </p>

          <h1>
            Welcome back, {studentName}! 👋
          </h1>

          <p className="muted">
            Small steps today. Big opportunities tomorrow.
          </p>
        </div>

        <div className="header-actions">
          <button
            className="icon-btn"
            aria-label="Notifications"
          >
            <Bell size={19} />
          </button>

          <div className="avatar" title={studentName}>
            {avatarInitial}
          </div>
        </div>
      </header>

      {/* AI CAREER BANNER */}
      <section className="dashboard-banner">
        <div>
          <span className="banner-tag">
            <Sparkles size={14} />
            YOUR AI CAREER COMPANION
          </span>

          <h2>
            Build skills. Prove abilities. Unlock opportunities.
          </h2>

          <p>
            Discover your strengths, close skill gaps and create
            real evidence of what you can do.
          </p>

          <Link to="/analysis" className="primary-btn">
            {analysis
              ? 'Update Skill Analysis'
              : 'Start Skill Analysis'}
            <ArrowUpRight size={16} />
          </Link>
        </div>

        <div className="banner-icon">
          <Brain size={75} />
        </div>
      </section>

      {/* STATISTICS */}
      <section className="stats-grid">
        <article className="stat-card">
          <span className="stat-icon blue">
            <TrendingUp />
          </span>

          <p>Career Readiness</p>

          <h2>
            {analysis
              ? `${Math.min(
                  100,
                  Math.max(0, analysis.readinessScore || 0)
                )}%`
              : '—'}
          </h2>

          <small>
            {analysis
              ? 'Based on your AI analysis'
              : 'Generate your analysis'}
          </small>
        </article>

        <article className="stat-card">
          <span className="stat-icon cyan">
            <Zap />
          </span>

          <p>Skills Identified</p>
          <h2>{analysis ? identifiedSkills : '—'}</h2>

          <small>
            Strengths and improvement areas
          </small>
        </article>

        <article className="stat-card">
          <span className="stat-icon purple">
            <Target />
          </span>

          <p>Active Missions</p>
          <h2>{analysis ? activeMissions : '—'}</h2>

          <small>
            {analysis
              ? `${missions.length} total missions`
              : 'Generate your missions'}
          </small>
        </article>

        <article className="stat-card">
          <span className="stat-icon green">
            <Award />
          </span>

          <p>Completed Missions</p>
          <h2>{analysis ? completedMissions : '—'}</h2>

          <small>Successfully completed</small>
        </article>
      </section>

      {/* LEARNING AND RECOMMENDATIONS */}
      <section className="dashboard-content">
        <div className="content-card">
          <div className="card-heading">
            <div>
              <h3>Continue Learning</h3>
              <p>Pick up where you left off</p>
            </div>

            <Link to="/missions">
              View all <ArrowUpRight size={14} />
            </Link>
          </div>

          {!analysis ? (
            <div className="dashboard-empty">
              <BookOpen size={27} />

              <strong>
                Your learning journey starts here
              </strong>

              <p>
                Generate an AI skill analysis to receive missions.
              </p>

              <Link to="/analysis">
                Start analysis <ArrowUpRight size={14} />
              </Link>
            </div>
          ) : continueMissions.length === 0 ? (
            <div className="dashboard-empty">
              <CheckCircle2 size={27} />

              <strong>All missions completed!</strong>

              <p>
                Generate a fresh analysis to discover new challenges.
              </p>
            </div>
          ) : (
            continueMissions.map(
              ({ mission, index, progress: percent }) => {
                const Icon = getIcon(mission.skill || '')

                return (
                  <div
                    className="mission"
                    key={`${mission.title}-${index}`}
                  >
                    <div className="mission-icon">
                      <Icon />
                    </div>

                    <div className="mission-info">
                      <strong>{mission.title}</strong>
                      <p>{mission.skill}</p>

                      <div className="mini-progress">
                        <div
                          style={{ width: `${percent}%` }}
                        />
                      </div>

                      <small>
                        {percent}% completed
                      </small>
                    </div>

                    <button
                      className="dashboard-mission-open"
                      onClick={() => navigate(`/mission/${index}`)}
                      aria-label={`Open ${mission.title}`}
                    >
                      <ChevronRight size={19} />
                    </button>
                  </div>
                )
              }
            )
          )}

          <Link
            to="/missions"
            className="recommendation-btn"
          >
            Explore learning missions
            <ChevronRight size={16} />
          </Link>
        </div>

        <div className="content-card">
          <div className="card-heading">
            <div>
              <h3>Recommended Next Steps</h3>
              <p>Focus on what matters most</p>
            </div>

            <Sparkles size={19} color="#20D3E8" />
          </div>

          <div className="recommendation-item">
            <span className="recommendation-icon">
              <Target />
            </span>

            <div>
              <strong>Close your skill gaps</strong>

              <p>
                {gaps.length
                  ? `${gaps.length} improvement areas identified.`
                  : 'Identify the skills required for your target role.'}
              </p>
            </div>
          </div>

          <div className="recommendation-item">
            <span className="recommendation-icon">
              <Briefcase />
            </span>

            <div>
              <strong>Build a practical project</strong>

              <p>
                Turn your knowledge into portfolio evidence.
              </p>
            </div>
          </div>

          <div className="recommendation-item">
            <span className="recommendation-icon">
              <Flame />
            </span>

            <div>
              <strong>Maintain your learning streak</strong>

              <p>
                Practice consistently to improve your abilities.
              </p>
            </div>
          </div>

          <Link
            to="/skill-gaps"
            className="recommendation-btn"
          >
            View skill gaps
            <ArrowUpRight size={15} />
          </Link>
        </div>
      </section>

      {/* CAREER DEVELOPMENT AND ACHIEVEMENTS */}
      <section className="dashboard-content">
        <div className="content-card">
          <div className="card-heading">
            <div>
              <h3>Career Development</h3>
              <p>Your progress at a glance</p>
            </div>

            <TrendingUp color="#20D3E8" />
          </div>

          <div className="recommendation-item">
            <span className="recommendation-icon">
              <Brain />
            </span>

            <div>
              <strong>Skill Analysis</strong>

              <p>
                Understand your current abilities.
              </p>

              <Link to="/analysis">
                Analyse skills <ArrowUpRight size={13} />
              </Link>
            </div>
          </div>

          <div className="recommendation-item">
            <span className="recommendation-icon">
              <Award />
            </span>

            <div>
              <strong>My Portfolio</strong>

              <p>
                Showcase projects and achievements.
              </p>

              <Link to="/portfolio">
                Open portfolio <ArrowUpRight size={13} />
              </Link>
            </div>
          </div>

          <div className="recommendation-item">
            <span className="recommendation-icon">
              <Briefcase />
            </span>

            <div>
              <strong>Career Paths</strong>

              <p>
                Explore roles that match your interests.
              </p>

              <Link to="/careers">
                Explore careers <ArrowUpRight size={13} />
              </Link>
            </div>
          </div>
        </div>

        <div className="content-card">
          <div className="card-heading">
            <div>
              <h3>Recent Achievements</h3>
              <p>Your completed missions</p>
            </div>

            <Award color="#20D3E8" />
          </div>

          {recentAchievements.length ? (
            recentAchievements.map(({ mission, index }) => (
              <div
                className="mission"
                key={`${mission.title}-${index}`}
              >
                <div className="mission-icon">
                  <CheckCircle2 />
                </div>

                <div className="mission-info">
                  <strong>{mission.title}</strong>
                  <p>{mission.skill}</p>
                  <small className="positive">
                    Mission completed
                  </small>
                </div>
              </div>
            ))
          ) : (
            <div className="dashboard-empty">
              <Clock3 size={27} />

              <strong>No achievements yet</strong>

              <p>
                Complete your first learning mission to unlock
                an achievement.
              </p>
            </div>
          )}

          <Link
            to="/missions"
            className="recommendation-btn"
          >
            View all missions
            <ArrowUpRight size={15} />
          </Link>
        </div>
      </section>
    </>
  )
}

export default Dashboard
