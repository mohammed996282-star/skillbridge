
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Clock3,
  Code2,
  Send,
  Sparkles,
  Trophy,
  MessageCircle,
  Loader2,
  Target,
  BookOpen,
  Lightbulb,
  Bug,
  GraduationCap,
  RotateCcw,
} from 'lucide-react'
import {
  loadStudentData,
  saveStudentData,
} from '../lib/studentData'
import '../App.css'

type Mission = {
  title: string
  description: string
  skill: string
  duration: string
  steps: string[]
}

type ChatMessage = {
  role: 'user' | 'assistant'
  content: string
}

type MentorMode = 'learn' | 'hint' | 'debug'

const API_URL = 'http://localhost:5000'

const modeDetails = {
  learn: {
    title: 'Learn Mode',
    description: 'Understand concepts step by step.',
    placeholder: 'Ask me to explain a concept...',
    icon: BookOpen,
  },
  hint: {
    title: 'Hint Mode',
    description: 'Get clues without revealing the answer.',
    placeholder: 'Ask for a hint about your next step...',
    icon: Lightbulb,
  },
  debug: {
    title: 'Debug Mode',
    description: 'Find errors and improve your code.',
    placeholder: 'Describe your coding problem...',
    icon: Bug,
  },
}

export default function MissionWorkspace() {
  const { id } = useParams()
  const navigate = useNavigate()

  const missionIndex = Number(id)

  const [mission, setMission] = useState<Mission | null>(null)
  const [loading, setLoading] = useState(true)

  const [completedSteps, setCompletedSteps] = useState<boolean[]>([])
  const [submission, setSubmission] = useState('')
  const [feedback, setFeedback] = useState('')
  const [question, setQuestion] = useState('')
  const [code, setCode] = useState('')
  const [mode, setMode] = useState<MentorMode>('learn')

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content:
        "Hi! 👋 I'm your SkillBridge AI Mentor. Choose Learn, Hint or Debug mode and ask me anything about your mission!",
    },
  ])

  const [mentorLoading, setMentorLoading] = useState(false)
  const [evaluationLoading, setEvaluationLoading] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  // Load mission and progress from Supabase
  useEffect(() => {
    let active = true

    async function loadMission() {
      setLoading(true)
      setError('')

      try {
        if (!Number.isInteger(missionIndex) || missionIndex < 0) {
          throw new Error('Invalid mission selected.')
        }

        const data = await loadStudentData()

        const analysis = data.analysis as
          | { missions?: unknown }
          | undefined

        const missions = Array.isArray(analysis?.missions)
          ? analysis.missions
          : []

        const selected = missions[missionIndex] as Mission | undefined

        if (
          !selected ||
          typeof selected.title !== 'string' ||
          typeof selected.description !== 'string' ||
          typeof selected.skill !== 'string' ||
          typeof selected.duration !== 'string' ||
          !Array.isArray(selected.steps) ||
          !selected.steps.every(step => typeof step === 'string')
        ) {
          throw new Error(
            'Mission not found. Please generate your AI Skill Analysis first.'
          )
        }

        if (!active) return

        setMission(selected)

        const allSteps = data.workspaceSteps as
          | Record<string, boolean[]>
          | undefined

        const savedSteps = allSteps?.[id || '']

        setCompletedSteps(
          selected.steps.map((_, index) => savedSteps?.[index] === true)
        )
      } catch (err) {
        if (!active) return

        console.error('Mission loading error:', err)

        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load your mission.'
        )

        setMission(null)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadMission()

    return () => {
      active = false
    }
  }, [id, missionIndex])

  const completedCount = completedSteps.filter(Boolean).length

  const progress = mission?.steps.length
    ? Math.round((completedCount / mission.steps.length) * 100)
    : 0

  // Save milestone progress to Supabase
  const toggleStep = async (index: number) => {
    if (!mission || saving) return

    const previousSteps = completedSteps

    const updatedSteps = completedSteps.map(
      (completed, currentIndex) =>
        currentIndex === index ? !completed : completed
    )

    const updatedCount = updatedSteps.filter(Boolean).length

    const updatedProgress = mission.steps.length
      ? Math.round((updatedCount / mission.steps.length) * 100)
      : 0

    const currentId = id || ''

    setCompletedSteps(updatedSteps)
    setSaving(true)
    setError('')

    try {
      const data = await loadStudentData()

      const existingSteps =
        data.workspaceSteps &&
        typeof data.workspaceSteps === 'object' &&
        !Array.isArray(data.workspaceSteps)
          ? data.workspaceSteps as Record<string, boolean[]>
          : {}

      const existingProgress =
        data.workspaceProgress &&
        typeof data.workspaceProgress === 'object' &&
        !Array.isArray(data.workspaceProgress)
          ? data.workspaceProgress as Record<string, number>
          : {}

      await saveStudentData({
        workspaceSteps: {
          ...existingSteps,
          [currentId]: updatedSteps,
        },
        workspaceProgress: {
          ...existingProgress,
          [currentId]: updatedProgress,
        },
      })
    } catch (err) {
      console.error('Progress save error:', err)

      setCompletedSteps(previousSteps)

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save your mission progress.'
      )
    } finally {
      setSaving(false)
    }
  }

  // Change AI Mentor mode
  const changeMode = (newMode: MentorMode) => {
    if (mode === newMode) return

    setMode(newMode)
    setMessages(previous => [
      ...previous,
      {
        role: 'assistant',
        content: `You've switched to ${modeDetails[newMode].title}. ${modeDetails[newMode].description}`,
      },
    ])
  }

  // AI Mentor
  const askMentor = async () => {
    if (!question.trim() || !mission || mentorLoading) return

    const userQuestion = question.trim()

    setMessages(previous => [
      ...previous,
      {
        role: 'user',
        content: userQuestion,
      },
    ])

    setQuestion('')
    setMentorLoading(true)
    setError('')

    try {
      const response = await fetch(`${API_URL}/api/mentor`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          mission,
          question: userQuestion,
          mode,
          code: mode === 'debug' ? code : '',
          completedSteps: mission.steps.filter(
            (_, index) => completedSteps[index]
          ),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'AI Mentor is unavailable.')
      }

      if (typeof data.answer !== 'string') {
        throw new Error('Invalid response received from AI Mentor.')
      }

      setMessages(previous => [
        ...previous,
        {
          role: 'assistant',
          content: data.answer,
        },
      ])
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Something went wrong.'

      setMessages(previous => [
        ...previous,
        {
          role: 'assistant',
          content: `Sorry, I couldn't respond right now. ${message}`,
        },
      ])
    } finally {
      setMentorLoading(false)
    }
  }

  // Evaluate student submission
  const evaluateSubmission = async () => {
    if (!submission.trim() || !mission || evaluationLoading) return

    setEvaluationLoading(true)
    setFeedback('')
    setError('')

    try {
      const response = await fetch(`${API_URL}/api/evaluate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          mission,
          submission: submission.trim(),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Evaluation failed.')
      }

      setFeedback(data.feedback)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Evaluation failed. Try again.'
      )
    } finally {
      setEvaluationLoading(false)
    }
  }

  // Loading state
  if (loading) {
    return (
      <div className="mission-workspace content-card">
        <Loader2 size={24} className="spin" />
        <p className="muted">Loading your mission...</p>
      </div>
    )
  }

  // Mission not found
  if (!mission) {
    return (
      <div className="mission-workspace">
        <button
          className="back-to-missions-btn"
          onClick={() => navigate('/missions')}
        >
          <ArrowLeft size={18} />
          Back to Learning Missions
        </button>

        <div className="content-card">
          <h2>Mission not found</h2>
          <p className="muted">
            {error || 'Generate your AI skill analysis first.'}
          </p>

          <button
            className="mission-launch-button"
            onClick={() => navigate('/analysis')}
          >
            Go to Skill Analysis
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="mission-workspace">
      <button
        className="back-to-missions-btn"
        onClick={() => navigate('/missions')}
      >
        <ArrowLeft size={18} />
        Back to Learning Missions
      </button>

      <div className="workspace-heading">
        <div>
          <p className="welcome-label">YOUR LEARNING JOURNEY</p>
          <h1>{mission.title}</h1>
          <p className="muted">{mission.description}</p>
        </div>

        <div className="workspace-reward">
          <Trophy size={20} />
          <span>250 XP Reward</span>
        </div>
      </div>

      <div className="workspace-stats">
        <div className="content-card">
          <Code2 size={22} />
          <span className="muted">Required Skill</span>
          <h3>{mission.skill}</h3>
        </div>

        <div className="content-card">
          <Clock3 size={22} />
          <span className="muted">Duration</span>
          <h3>{mission.duration}</h3>
        </div>

        <div className="content-card">
          <Target size={22} />
          <span className="muted">Progress</span>
          <h3>{progress}%</h3>
        </div>
      </div>

      <div className="content-card workspace-progress-card">
        <div className="workspace-section-heading">
          <div>
            <h3>Mission Progress</h3>
            <p className="muted">
              {completedCount} of {mission.steps.length} milestones completed
            </p>
          </div>
          <strong>{progress}%</strong>
        </div>

        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>

        {saving && (
          <p className="muted">Saving your progress...</p>
        )}
      </div>

      <div className="workspace-grid">
        <section className="content-card milestones-card">
          <div className="workspace-section-heading">
            <div>
              <p className="welcome-label">STEP BY STEP</p>
              <h2>Mission Milestones</h2>
            </div>
            <BookOpen size={24} />
          </div>

          <div className="milestone-list">
            {mission.steps.map((step, index) => (
              <button
                type="button"
                key={`${index}-${step}`}
                className={`milestone-item ${
                  completedSteps[index] ? 'completed' : ''
                }`}
                onClick={() => toggleStep(index)}
                disabled={saving}
              >
                {completedSteps[index] ? (
                  <CheckCircle2 size={22} />
                ) : (
                  <Circle size={22} />
                )}

                <span>
                  <small>STEP {index + 1}</small>
                  {step}
                </span>
              </button>
            ))}
          </div>

          {progress === 100 && (
            <div className="mission-complete-message">
              <Trophy size={22} />
              <div>
                <strong>All milestones completed!</strong>
                <p>You have completed the learning checklist.</p>
              </div>
            </div>
          )}
        </section>

        <section className="content-card submission-card">
          <div className="workspace-section-heading">
            <div>
              <p className="welcome-label">SHOW YOUR WORK</p>
              <h2>Submit Your Work</h2>
            </div>
            <Sparkles size={24} />
          </div>

          <p className="muted">
            Describe what you built, share your solution, or paste your project
            link. Our AI will provide feedback based on the information you
            submit.
          </p>

          <textarea
            className="submission-textarea"
            placeholder="Describe your work, explain your approach, or paste your project link..."
            value={submission}
            onChange={event => setSubmission(event.target.value)}
            rows={7}
          />

          <button
            className="mission-launch-button"
            onClick={evaluateSubmission}
            disabled={!submission.trim() || evaluationLoading}
          >
            {evaluationLoading ? (
              <>
                <Loader2 size={18} className="spin" />
                Evaluating...
              </>
            ) : (
              <>
                <Sparkles size={18} />
                Evaluate My Work
              </>
            )}
          </button>

          {error && (
            <p className="workspace-error">{error}</p>
          )}

          {feedback && (
            <div className="evaluation-result">
              <h3>
                <CheckCircle2 size={20} />
                AI Evaluation
              </h3>
              <p>{feedback}</p>
            </div>
          )}
        </section>
      </div>

      {/* AI MISSION MENTOR */}

      <section className="content-card mentor-card">
        <div className="workspace-section-heading">
          <div>
            <p className="welcome-label">YOUR PERSONAL AI GUIDE</p>
            <h2>
              <MessageCircle size={23} />
              AI Mission Mentor
            </h2>
            <p className="muted">
              Choose a mode and get personalized help with your mission.
            </p>
          </div>
          <Sparkles size={25} />
        </div>

        {/* Mentor modes */}

        <div className="mentor-mode-grid">
          {(Object.keys(modeDetails) as MentorMode[]).map(modeKey => {
            const details = modeDetails[modeKey]
            const Icon = details.icon

            return (
              <button
                key={modeKey}
                type="button"
                className={`mentor-mode-button ${
                  mode === modeKey ? 'active' : ''
                }`}
                onClick={() => changeMode(modeKey)}
                disabled={mentorLoading}
              >
                <Icon size={21} />
                <strong>{details.title}</strong>
                <small>{details.description}</small>
              </button>
            )
          })}
        </div>

        {/* Debug code input */}

        {mode === 'debug' && (
          <div className="mentor-code-section">
            <label htmlFor="mentor-code">
              <Code2 size={17} />
              Paste your code for debugging
            </label>

            <textarea
              id="mentor-code"
              className="submission-textarea mentor-code-input"
              placeholder="Paste your HTML, CSS, JavaScript or other code here..."
              value={code}
              onChange={event => setCode(event.target.value)}
              rows={7}
            />

            <button
              type="button"
              className="mentor-clear-code"
              onClick={() => setCode('')}
              disabled={!code}
            >
              <RotateCcw size={14} />
              Clear code
            </button>
          </div>
        )}

        {/* Chat messages */}

        <div className="mentor-chat" aria-live="polite">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`mentor-message ${message.role}`}
            >
              <strong>
                {message.role === 'assistant' ? 'AI Mentor' : 'You'}
              </strong>
              <p>{message.content}</p>
            </div>
          ))}

          {mentorLoading && (
            <div className="mentor-message assistant">
              <Loader2 size={18} className="spin" />
              <span>Thinking...</span>
            </div>
          )}
        </div>

        {/* Mentor question input */}

        <form
          className="mentor-input-row"
          onSubmit={event => {
            event.preventDefault()
            askMentor()
          }}
        >
          <input
            type="text"
            placeholder={modeDetails[mode].placeholder}
            value={question}
            onChange={event => setQuestion(event.target.value)}
            disabled={mentorLoading}
          />

          <button
            type="submit"
            className="mission-launch-button"
            disabled={!question.trim() || mentorLoading}
            aria-label="Send message"
          >
            {mentorLoading ? (
              <Loader2 size={18} className="spin" />
            ) : (
              <Send size={18} />
            )}
          </button>
        </form>

        <p className="mentor-mode-note">
          <GraduationCap size={15} />
          Currently using {modeDetails[mode].title}
        </p>
      </section>
    </div>
  )
}
