
import {
  Target,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  Code,
  Database,
  Palette,
  Brain,
  ArrowUpRight,
  BookOpen,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../App.css'

type Gap = {
  skill: string
  currentLevel: number
  targetLevel: number
  reason: string
}

type Analysis = {
  readinessScore: number
  strengths: string[]
  gaps: Gap[]
  missions: unknown[]
  advice: string
}

export default function SkillGaps() {
  const navigate = useNavigate()
  const [analysis, setAnalysis] = useState<Analysis | null>(null)

  useEffect(() => {
    const loadAnalysis = () => {
      try {
        const saved = localStorage.getItem('skillbridge-analysis')
        if (!saved) {
          setAnalysis(null)
          return
        }

        const parsed = JSON.parse(saved)
        setAnalysis({
          ...parsed,
          gaps: Array.isArray(parsed.gaps) ? parsed.gaps : [],
          strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
        })
      } catch {
        setAnalysis(null)
      }
    }

    loadAnalysis()
    window.addEventListener('focus', loadAnalysis)
    return () => window.removeEventListener('focus', loadAnalysis)
  }, [])

  const gaps = analysis?.gaps || []
  const highPriority = gaps.filter(
    gap => gap.targetLevel - gap.currentLevel >= 40
  ).length

  const getIcon = (name: string) => {
    const value = name.toLowerCase()
    if (value.includes('database') || value.includes('backend') || value.includes('sql')) return Database
    if (value.includes('design') || value.includes('ui')) return Palette
    if (value.includes('problem') || value.includes('ai') || value.includes('machine')) return Brain
    return Code
  }

  const averageGap = gaps.length
    ? Math.round(
        gaps.reduce(
          (sum, gap) => sum + Math.max(0, gap.targetLevel - gap.currentLevel),
          0
        ) / gaps.length
      )
    : 0

  return (
    <div className="page-container skill-gaps-page">
      <div className="skill-gaps-header">
        <div>
          <p className="welcome-label">CAREER INTELLIGENCE</p>
          <h1>Skill Gap Analysis</h1>
          <p className="muted">
            Identify what you know, discover what is missing, and build the skills
            needed for your career goal.
          </p>
        </div>
        <div className="skill-gaps-header-icon"><Target size={28} /></div>
      </div>

      {!analysis ? (
        <div className="content-card skill-gaps-empty">
          <Sparkles size={34} />
          <h3>No AI analysis yet</h3>
          <p className="muted">
            Generate your career report to see your personalized skill gaps.
          </p>
          <button
            className="mission-launch-button"
            onClick={() => navigate('/analysis')}
          >
            Generate Skill Analysis <ArrowUpRight size={17} />
          </button>
        </div>
      ) : (
        <>
          <div className="skill-gap-stats">
            <div className="stat-card">
              <span className="stat-icon blue"><Target /></span>
              <p>Skills Analysed</p>
              <h2>{gaps.length}</h2>
              <small>AI identified skill gaps</small>
            </div>

            <div className="stat-card">
              <span className="stat-icon cyan"><TrendingUp /></span>
              <p>Skills to Improve</p>
              <h2>{gaps.filter(gap => gap.targetLevel > gap.currentLevel).length}</h2>
              <small>Skills below target level</small>
            </div>

            <div className="stat-card">
              <span className="stat-icon purple"><AlertCircle /></span>
              <p>High Priority Gaps</p>
              <h2>{highPriority}</h2>
              <small>Focus on these first</small>
            </div>

            <div className="stat-card">
              <span className="stat-icon green"><TrendingUp /></span>
              <p>Average Skill Gap</p>
              <h2>{averageGap}%</h2>
              <small>Average improvement needed</small>
            </div>
          </div>

          <div className="content-card skill-gap-overview">
            <div className="card-heading">
              <div>
                <h3>Your Skill Development Overview</h3>
                <p className="muted">Your current readiness for your career goal</p>
              </div>
              <span className="overview-score">
                {Math.min(100, Math.max(0, analysis.readinessScore || 0))}%
              </span>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${Math.min(100, Math.max(0, analysis.readinessScore || 0))}%`,
                }}
              />
            </div>
            <p className="muted overview-caption">
              Career readiness score based on your AI skill analysis.
            </p>
          </div>

          <div className="content-card skill-gap-list-card">
            <div className="card-heading">
              <div>
                <h3>Identified Skill Gaps</h3>
                <p className="muted">Compare your current skills with your target level.</p>
              </div>
              <Sparkles size={21} />
            </div>

            {gaps.length === 0 ? (
              <p className="muted">No skill gaps were returned by the analysis.</p>
            ) : (
              gaps.map((skill, index) => {
                const Icon = getIcon(skill.skill || '')
                const current = Math.min(100, Math.max(0, skill.currentLevel || 0))
                const target = Math.min(100, Math.max(0, skill.targetLevel || 0))
                const difference = Math.max(0, target - current)
                const priority = difference >= 40 ? 'High' : difference >= 20 ? 'Medium' : 'Low'

                return (
                  <div className="skill-gap-item" key={`${skill.skill}-${index}`}>
                    <div className="skill-gap-item-top">
                      <div className="skill-gap-name">
                        <span className="mission-icon"><Icon size={21} /></span>
                        <div>
                          <strong>{skill.skill}</strong>
                          <p className="muted">{skill.reason}</p>
                        </div>
                      </div>
                      <span className={`skill-priority priority-${priority.toLowerCase()}`}>
                        {priority} Priority
                      </span>
                    </div>

                    <div className="skill-level-labels">
                      <span>Current level <strong>{current}%</strong></span>
                      <span>Target level <strong>{target}%</strong></span>
                    </div>

                    <div className="skill-comparison-track">
                      <div className="skill-current-bar" style={{ width: `${current}%` }} />
                      <div className="skill-target-marker" style={{ left: `${target}%` }} />
                    </div>

                    <div className="skill-gap-footer">
                      <span>{difference}% improvement needed</span>
                      <span>{target > 0 ? Math.round((current / target) * 100) : 100}% of target reached</span>
                    </div>
                  </div>
                )
              })
            )}
          </div>

          <div className="content-card skill-strategy-card">
            <div className="card-heading">
              <div>
                <h3><Sparkles size={19} /> AI Improvement Strategy</h3>
                <p className="muted">Recommendations from your career analysis</p>
              </div>
            </div>

            <p className="skill-strategy-advice">
              {analysis.advice || 'Continue building practical experience in your identified skill areas.'}
            </p>

            <div className="strengths-heading">
              <CheckCircle2 size={19} />
              <strong>Your Existing Strengths</strong>
            </div>

            {analysis.strengths.length ? (
              analysis.strengths.map((strength, index) => (
                <div className="recommendation-item" key={index}>
                  <span className="recommendation-icon"><CheckCircle2 /></span>
                  <div>
                    <strong>{strength}</strong>
                    <p>Use this strength to support your learning journey.</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="muted">No strengths were returned in this analysis.</p>
            )}

            <button
              className="mission-launch-button skill-gap-action"
              onClick={() => navigate('/missions')}
            >
              Explore Learning Missions <BookOpen size={17} />
            </button>
          </div>
        </>
      )}
    </div>
  )
}
