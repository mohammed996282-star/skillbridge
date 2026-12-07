
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Brain,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Target,
  TrendingUp,
  BookOpen,
  Zap,
  RefreshCw,
} from 'lucide-react'
import { loadStudentData, saveStudentData } from '../lib/studentData'
import '../App.css'

export type SkillAnalysisData = {
  readinessScore: number
  strengths: string[]
  gaps: {
    skill: string
    currentLevel: number
    targetLevel: number
    reason: string
  }[]
  missions: {
    title: string
    description: string
    skill: string
    duration: string
    steps: string[]
  }[]
  advice: string
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

function SkillAnalysis() {
  const navigate = useNavigate()

  const [skills, setSkills] = useState('')
  const [goal, setGoal] = useState('')
  const [analysis, setAnalysis] = useState<SkillAnalysisData | null>(null)
  const [loading, setLoading] = useState(false)
  const [loadingSaved, setLoadingSaved] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    const loadSavedAnalysis = async () => {
      try {
        const data = await loadStudentData()

        if (active && data.analysis) {
          setAnalysis(data.analysis as SkillAnalysisData)
        }
      } catch (err) {
        console.error('Could not load saved analysis:', err)
      } finally {
        if (active) setLoadingSaved(false)
      }
    }

    loadSavedAnalysis()

    return () => {
      active = false
    }
  }, [])

  const analyseSkills = async () => {
    if (!skills.trim() || !goal || loading) return

    setLoading(true)
    setError('')

    try {
      const response = await fetch(`${API_URL}/api/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          skills: skills.trim(),
          goal,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Analysis failed. Please try again.')
      }

      const result = data.analysis as SkillAnalysisData

      if (
        !result ||
        typeof result.readinessScore !== 'number' ||
        !Array.isArray(result.strengths) ||
        !Array.isArray(result.gaps) ||
        !Array.isArray(result.missions) ||
        typeof result.advice !== 'string'
      ) {
        throw new Error('AI returned an invalid analysis format.')
      }

      // Save the analysis and reset progress in this student's account.
      await saveStudentData({
        analysis: result,
        workspaceProgress: {},
      })

      setAnalysis(result)

    } catch (err: any) {
  console.error('FULL SKILL ANALYSIS ERROR:', err)

  setError(
    err?.message ||
    err?.details ||
    err?.hint ||
    JSON.stringify(err) ||
    'Unknown error. Check browser console.'
  )

    } finally {
      setLoading(false)
    }
  }

  const resetAnalysis = () => {
    setAnalysis(null)
    setError('')
    setSkills('')
    setGoal('')
  }

  if (loadingSaved) {
    return <div className="auth-loading">Loading saved analysis...</div>
  }

  return (
    <div className="dashboard-main skill-analysis-page">
      <div className="analysis-page-heading">
        <div>
          <p className="welcome-label">AI CAREER INTELLIGENCE</p>
          <h1 className="analysis-title">
            Skill Analysis <Brain color="#20D3E8" />
          </h1>
          <p className="muted">
            Discover your strengths, identify skill gaps, and build a
            personalized roadmap toward your dream career.
          </p>
        </div>

        {analysis && (
          <button
            className="analysis-reset-button"
            onClick={resetAnalysis}
          >
            <RefreshCw size={16} />
            New Analysis
          </button>
        )}
      </div>

      <div className="content-card analysis-form-card">
        <div className="analysis-card-heading">
          <Sparkles color="#20D3E8" size={23} />
          <h3>Tell us about your skills</h3>
        </div>

        <p className="muted">
          Add your current technical skills. Separate them with commas.
        </p>

        <textarea
          className="analysis-textarea"
          value={skills}
          onChange={event => setSkills(event.target.value)}
          placeholder="Example: HTML, CSS, JavaScript, React, Python..."
          rows={5}
        />

        <h3 className="analysis-goal-heading">
          What is your career goal?
        </h3>

        <select
          className="analysis-select"
          value={goal}
          onChange={event => setGoal(event.target.value)}
        >
          <option value="">Select your career goal</option>
          <option value="Frontend Developer">Frontend Developer</option>
          <option value="Backend Developer">Backend Developer</option>
          <option value="Full Stack Developer">Full Stack Developer</option>
          <option value="AI / ML Engineer">AI / ML Engineer</option>
          <option value="Data Scientist">Data Scientist</option>
          <option value="UI / UX Designer">UI / UX Designer</option>
          <option value="Cybersecurity Engineer">Cybersecurity Engineer</option>
        </select>

        <button
          className="analysis-generate-button"
          onClick={analyseSkills}
          disabled={!skills.trim() || !goal || loading}
        >
          {loading ? (
            <>
              <Loader2 size={20} className="spin-icon" />
              AI is analysing your skills...
            </>
          ) : (
            <>
              <Sparkles size={20} />
              Generate AI Skill Analysis
              <ArrowRight size={19} />
            </>
          )}
        </button>

        <p className="analysis-helper-text">
          <Brain size={14} />
          Powered by Gemini AI · Personalized career intelligence
        </p>
      </div>

      {error && (
        <div className="content-card analysis-error">
          <AlertCircle size={21} color="#F87171" />
          <div>
            <h3>AI Connection Error</h3>
            <p>{error}</p>
          </div>
        </div>
      )}

      {analysis && (
        <div className="analysis-results">
          <div className="content-card analysis-result-header">
            <div>
              <p className="welcome-label">YOUR AI REPORT</p>
              <h2>
                <CheckCircle2 color="#20D3E8" size={25} />
                Your Skill Analysis
              </h2>
              <p className="muted">
                Your latest personalized career readiness report.
              </p>
            </div>

            <div className="readiness-score">
              <span>CAREER READINESS</span>
              <strong>{analysis.readinessScore}/100</strong>
              <span>AI estimated score</span>
            </div>
          </div>

          <div className="analysis-result-grid">
            <div className="content-card">
              <h3>
                <TrendingUp color="#20D3E8" size={20} />
                Your Strengths
              </h3>

              {analysis.strengths.map((item, index) => (
                <div className="analysis-list-item" key={index}>
                  <CheckCircle2 size={17} color="#20D3E8" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="content-card">
              <h3>
                <Target color="#A78BFA" size={20} />
                Skill Gaps Identified
              </h3>

              {analysis.gaps.map((gap, index) => (
                <div className="analysis-gap-item" key={index}>
                  <div className="analysis-gap-heading">
                    <strong>{gap.skill}</strong>
                    <span>
                      {gap.currentLevel}% → {gap.targetLevel}%
                    </span>
                  </div>

                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${Math.min(100, Math.max(0, gap.currentLevel))}%`,
                      }}
                    />
                  </div>

                  <p className="muted">{gap.reason}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="content-card analysis-advice-card">
            <h3>
              <Brain color="#20D3E8" size={21} />
              Personalized Career Advice
            </h3>

            <p className="muted">{analysis.advice}</p>
          </div>

          <div className="content-card analysis-missions-card">
            <h3>
              <Zap color="#A78BFA" size={21} />
              Your Personalized Learning Roadmap
            </h3>

            <p className="muted">
              SkillBridge generated {analysis.missions.length} learning
              missions based on your skills and career goal.
            </p>

            <div className="analysis-action-buttons">
              <button
                className="mission-launch-button"
                onClick={() => navigate('/skill-gaps')}
              >
                <Target size={17} />
                Explore Skill Gaps
              </button>

              <button
                className="mission-launch-button"
                onClick={() => navigate('/missions')}
              >
                <BookOpen size={17} />
                Explore Learning Missions
                <ArrowRight size={17} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default SkillAnalysis
