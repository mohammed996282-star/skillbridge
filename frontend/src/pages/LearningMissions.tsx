
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BookOpen,
  Code2,
  Database,
  Brain,
  Clock3,
  CheckCircle2,
  Target,
  Flame,
  Play,
  Trophy,
  Sparkles,
  ArrowRight,
  RefreshCw,
  ExternalLink,
  GraduationCap,
} from 'lucide-react'
import { loadStudentData } from '../lib/studentData'
import '../App.css'

type Mission = {
  title: string
  description: string
  skill: string
  duration: string
  steps: string[]
}

type LearningResource = {
  name: string
  url: string
  description: string
}

const XP_PER_MISSION = 250

const learningResources: {
  [key: string]: LearningResource[]
} = {
  html: [
    {
      name: 'MDN HTML Tutorial',
      url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content',
      description: 'Learn HTML fundamentals and page structure.',
    },
    {
      name: 'W3Schools HTML',
      url: 'https://www.w3schools.com/html/',
      description: 'Practice HTML with interactive examples.',
    },
  ],
  css: [
    {
      name: 'MDN CSS Tutorial',
      url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics',
      description: 'Learn styling, selectors and layouts.',
    },
    {
      name: 'CSS Flexbox Guide',
      url: 'https://css-tricks.com/snippets/css/a-guide-to-flexbox/',
      description: 'Understand modern CSS layouts.',
    },
  ],
  javascript: [
    {
      name: 'JavaScript.info',
      url: 'https://javascript.info/',
      description: 'Learn JavaScript from basics to advanced.',
    },
    {
      name: 'MDN JavaScript',
      url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide',
      description: 'Explore JavaScript concepts and examples.',
    },
  ],
  react: [
    {
      name: 'React Official Learn',
      url: 'https://react.dev/learn',
      description: 'Learn React directly from the official documentation.',
    },
    {
      name: 'React Tutorial',
      url: 'https://www.w3schools.com/react/',
      description: 'Practice React fundamentals.',
    },
  ],
  typescript: [
    {
      name: 'TypeScript Handbook',
      url: 'https://www.typescriptlang.org/docs/handbook/intro.html',
      description: 'Learn TypeScript step by step.',
    },
    {
      name: 'TypeScript Exercises',
      url: 'https://typescript-exercises.github.io/',
      description: 'Practice TypeScript through exercises.',
    },
  ],
  python: [
    {
      name: 'Python Official Tutorial',
      url: 'https://docs.python.org/3/tutorial/',
      description: 'Learn Python programming fundamentals.',
    },
    {
      name: 'W3Schools Python',
      url: 'https://www.w3schools.com/python/',
      description: 'Practice Python with examples.',
    },
  ],
  sql: [
    {
      name: 'SQLBolt',
      url: 'https://sqlbolt.com/',
      description: 'Learn SQL using interactive lessons.',
    },
    {
      name: 'W3Schools SQL',
      url: 'https://www.w3schools.com/sql/',
      description: 'Practice SQL queries.',
    },
  ],
  database: [
    {
      name: 'Supabase Documentation',
      url: 'https://supabase.com/docs',
      description: 'Learn PostgreSQL and Supabase.',
    },
    {
      name: 'SQLBolt',
      url: 'https://sqlbolt.com/',
      description: 'Practice database queries.',
    },
  ],
  git: [
    {
      name: 'GitHub Skills',
      url: 'https://skills.github.com/',
      description: 'Learn Git and GitHub through practical exercises.',
    },
    {
      name: 'Git Official Book',
      url: 'https://git-scm.com/book/en/v2',
      description: 'Understand Git version control.',
    },
  ],
  api: [
    {
      name: 'Postman Learning Center',
      url: 'https://learning.postman.com/',
      description: 'Learn APIs and API testing.',
    },
    {
      name: 'MDN HTTP Guide',
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP',
      description: 'Understand HTTP and web requests.',
    },
  ],
  node: [
    {
      name: 'Node.js Documentation',
      url: 'https://nodejs.org/en/learn',
      description: 'Learn server-side JavaScript.',
    },
    {
      name: 'Express Documentation',
      url: 'https://expressjs.com/en/starter/installing.html',
      description: 'Build web servers with Express.',
    },
  ],
  machine: [
    {
      name: 'Google Machine Learning',
      url: 'https://developers.google.com/machine-learning/crash-course',
      description: 'Learn machine learning fundamentals.',
    },
    {
      name: 'Kaggle Learn',
      url: 'https://www.kaggle.com/learn',
      description: 'Practice machine learning and data science.',
    },
  ],
  ai: [
    {
      name: 'Google AI Education',
      url: 'https://ai.google/education/',
      description: 'Explore AI concepts and learning resources.',
    },
    {
      name: 'Hugging Face Learn',
      url: 'https://huggingface.co/learn',
      description: 'Learn modern AI and machine learning.',
    },
  ],
  data: [
    {
      name: 'Kaggle Learn',
      url: 'https://www.kaggle.com/learn',
      description: 'Learn data science through practical courses.',
    },
    {
      name: 'Google Data Analytics',
      url: 'https://developers.google.com/analytics',
      description: 'Explore analytics concepts and tools.',
    },
  ],
  default: [
    {
      name: 'freeCodeCamp',
      url: 'https://www.freecodecamp.org/learn/',
      description: 'Learn programming through free interactive courses.',
    },
    {
      name: 'W3Schools',
      url: 'https://www.w3schools.com/',
      description: 'Explore tutorials and practical examples.',
    },
  ],
}

function getLearningResources(skill: string): LearningResource[] {
  const value = skill.toLowerCase()

  if (value.includes('typescript')) return learningResources.typescript
  if (value.includes('javascript')) return learningResources.javascript
  if (value.includes('html')) return learningResources.html
  if (value.includes('css')) return learningResources.css
  if (value.includes('react')) return learningResources.react
  if (value.includes('python')) return learningResources.python
  if (value.includes('sql')) return learningResources.sql
  if (value.includes('database') || value.includes('postgres')) {
    return learningResources.database
  }
  if (value.includes('git') || value.includes('github')) {
    return learningResources.git
  }
  if (value.includes('api')) return learningResources.api
  if (value.includes('node') || value.includes('express')) {
    return learningResources.node
  }
  if (value.includes('machine')) return learningResources.machine
  if (value.includes('ai') || value.includes('artificial intelligence')) {
    return learningResources.ai
  }
  if (value.includes('data')) return learningResources.data

  return learningResources.default
}

export default function LearningMissions() {
  const navigate = useNavigate()

  const [missions, setMissions] = useState<Mission[]>([])
  const [progress, setProgress] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadMissions = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const data = await loadStudentData()

      const analysis = data.analysis as
        | { missions?: unknown }
        | undefined

      const savedMissions = Array.isArray(analysis?.missions)
        ? analysis.missions
        : []

      const validMissions = savedMissions.filter(
        (mission): mission is Mission => {
          if (!mission || typeof mission !== 'object') return false

          const item = mission as Record<string, unknown>

          return (
            typeof item.title === 'string' &&
            typeof item.description === 'string' &&
            typeof item.skill === 'string' &&
            typeof item.duration === 'string' &&
            Array.isArray(item.steps) &&
            item.steps.every(step => typeof step === 'string')
          )
        }
      )

      setMissions(validMissions)

      const savedProgress = data.workspaceProgress

      setProgress(
        savedProgress &&
          typeof savedProgress === 'object' &&
          !Array.isArray(savedProgress)
          ? savedProgress as Record<string, number>
          : {}
      )
    } catch (err) {
      console.error('Could not load missions:', err)

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load your learning missions.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadMissions()

    window.addEventListener('focus', loadMissions)

    return () => {
      window.removeEventListener('focus', loadMissions)
    }
  }, [loadMissions])

  const getIcon = (skill: string) => {
    const value = skill.toLowerCase()

    if (value.includes('database') || value.includes('sql')) {
      return Database
    }

    if (
      value.includes('ai') ||
      value.includes('machine') ||
      value.includes('data science')
    ) {
      return Brain
    }

    return Code2
  }

  const getProgress = (index: number) => {
    const value = Number(progress[String(index)] || 0)

    return Number.isFinite(value)
      ? Math.min(100, Math.max(0, value))
      : 0
  }

  const completed = useMemo(
    () =>
      missions.filter(
        (_, index) => getProgress(index) === 100
      ).length,
    [missions, progress]
  )

  const active = missions.filter(
    (_, index) => getProgress(index) > 0 && getProgress(index) < 100
  ).length

  const averageProgress = missions.length
    ? Math.round(
        missions.reduce(
          (sum, _, index) => sum + getProgress(index),
          0
        ) / missions.length
      )
    : 0

  const earnedXP = completed * XP_PER_MISSION

  return (
    <div className="page-container missions-page">
      <div className="workspace-section-heading">
        <div>
          <p className="welcome-label">YOUR PERSONAL LEARNING PATH</p>
          <h1>Learning Missions</h1>
          <p className="muted">
            Turn your skill gaps into real-world projects and career-ready
            experience.
          </p>
        </div>

        <button
          className="mission-refresh-button"
          onClick={loadMissions}
          title="Refresh missions"
          aria-label="Refresh missions"
        >
          <RefreshCw size={18} />
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <BookOpen />
          <h2>{missions.length}</h2>
          <p>Available Missions</p>
        </div>

        <div className="stat-card">
          <Trophy />
          <h2>{completed}</h2>
          <p>Completed</p>
        </div>

        <div className="stat-card">
          <Target />
          <h2>{averageProgress}%</h2>
          <p>Average Progress</p>
        </div>

        <div className="stat-card">
          <Flame />
          <h2>{earnedXP}</h2>
          <p>XP Earned</p>
        </div>
      </div>

      {!loading && missions.length > 0 && (
        <div className="mission-overview-card">
          <div>
            <Sparkles size={20} />
            <strong>Your learning journey</strong>
          </div>

          <p>
            {active} active · {completed} completed ·{' '}
            {missions.length - completed - active} not started
          </p>

          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${averageProgress}%` }}
            />
          </div>
        </div>
      )}

      {error && (
        <div className="content-card">
          <p className="error-message">{error}</p>

          <button
            className="mission-launch-button"
            onClick={loadMissions}
          >
            Try Again
            <RefreshCw size={16} />
          </button>
        </div>
      )}

      <div className="mission-grid">
        {loading ? (
          <div className="content-card">
            <p className="muted">
              Loading your personalized missions...
            </p>
          </div>
        ) : error ? null : missions.length === 0 ? (
          <div className="content-card mission-empty-state">
            <div className="mission-icon">
              <BookOpen size={28} />
            </div>

            <h3>No missions available yet</h3>

            <p className="muted">
              Complete your AI Skill Analysis first. SkillBridge will generate
              personalized missions based on your skills and career goal.
            </p>

            <button
              className="mission-launch-button"
              onClick={() => navigate('/analysis')}
            >
              Generate My Missions
              <ArrowRight size={17} />
            </button>
          </div>
        ) : (
          missions.map((mission, index) => {
            const Icon = getIcon(mission.skill)
            const percent = getProgress(index)
            const resources = getLearningResources(mission.skill)

            return (
              <div
                className="content-card premium-mission-card"
                key={`${mission.title}-${index}`}
              >
                <div className="premium-mission-top">
                  <div className="mission-icon">
                    <Icon size={23} />
                  </div>

                  <span className="mission-number">
                    MISSION {String(index + 1).padStart(2, '0')}
                  </span>

                  {percent === 100 && (
                    <span className="mission-done">
                      COMPLETED
                    </span>
                  )}
                </div>

                <h3>{mission.title}</h3>

                <p className="muted">{mission.description}</p>

                <div className="mission-tags">
                  <span>
                    <Target size={14} />
                    {mission.skill}
                  </span>

                  <span>
                    <Clock3 size={14} />
                    {mission.duration}
                  </span>

                  <span>
                    <CheckCircle2 size={14} />
                    {mission.steps.length} milestones
                  </span>
                </div>

                <div className="mission-progress-heading">
                  <span>Your progress</span>
                  <strong>{percent}%</strong>
                </div>

                <div
                  className="progress-track"
                  role="progressbar"
                  aria-valuenow={percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className="progress-fill"
                    style={{ width: `${percent}%` }}
                  />
                </div>

                {/* DIRECT LEARNING RESOURCES */}

                <div className="mission-learning-resources">
                  <div className="mission-learning-heading">
                    <GraduationCap size={19} />
                    <strong>Learn this skill</strong>
                  </div>

                  {resources.map(resource => (
                    <a
                      key={resource.name}
                      className="mission-resource-link"
                      href={resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <div>
                        <strong>{resource.name}</strong>
                        <small>{resource.description}</small>
                      </div>

                      <ExternalLink size={17} />
                    </a>
                  ))}
                </div>

                <div className="mission-card-footer">
                  <span className="mission-xp">
                    <Trophy size={15} />
                    {percent === 100
                      ? '250 XP earned'
                      : '+250 XP reward'}
                  </span>

                  <button
                    className="mission-launch-button"
                    onClick={() => navigate(`/mission/${index}`)}
                  >
                    {percent === 100
                      ? 'Review Mission'
                      : percent > 0
                        ? 'Continue Mission'
                        : 'Start Mission'}

                    <Play size={15} />
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
