
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Sparkles,
  BriefcaseBusiness,
  Target,
  BookOpen,
  ArrowRight,
  Loader2,
  RefreshCw,
  CheckCircle2,
  Lightbulb,
  GraduationCap,
  AlertCircle,
} from 'lucide-react'
import {
  loadStudentData,
  saveStudentData,
} from '../lib/studentData'
import '../App.css'

type Career = {
  title: string
  matchScore: number
  summary: string
  whyItFits: string
  skillsToLearn: string[]
  roadmap: string[]
}

type CareerData = {
  recommendations: Career[]
  generalAdvice: string
}

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000'

function Careers() {
  const navigate = useNavigate()

  const [skills, setSkills] = useState('')
  const [interests, setInterests] = useState('')
  const [preferredCareer, setPreferredCareer] = useState('')
  const [careerData, setCareerData] = useState<CareerData | null>(null)
  const [loading, setLoading] = useState(false)
  const [loadingSaved, setLoadingSaved] = useState(true)
  const [error, setError] = useState('')
  const [selectedCareer, setSelectedCareer] = useState<number | null>(null)

  useEffect(() => {
    let active = true

    async function loadSavedCareers() {
      try {
        const data = await loadStudentData()

        if (!active) return

        if (data.analysis) {
          const analysis = data.analysis as {
            strengths?: string[]
            gaps?: { skill: string }[]
          }

          const existingSkills = [
            ...(analysis.strengths || []),
            ...((analysis.gaps || []).map(gap => gap.skill)),
          ]

          setSkills([...new Set(existingSkills)].join(', '))
        }

        if (data.careerProfile) {
          const profile = data.careerProfile as {
            skills?: string
            interests?: string
            preferredCareer?: string
          }

          if (profile.skills) setSkills(profile.skills)
          if (profile.interests) setInterests(profile.interests)
          if (profile.preferredCareer) {
            setPreferredCareer(profile.preferredCareer)
          }
        }

        if (data.careerRecommendations) {
          setCareerData(
            data.careerRecommendations as CareerData
          )
        }
      } catch (err) {
        console.error('Could not load career data:', err)
      } finally {
        if (active) setLoadingSaved(false)
      }
    }

    loadSavedCareers()

    return () => {
      active = false
    }
  }, [])

  async function generateCareers() {
    if (!skills.trim() || !interests.trim() || loading) return

    setLoading(true)
    setError('')
    setSelectedCareer(null)

    try {
      const response = await fetch(`${API_URL}/api/careers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          skills: skills.trim(),
          interests: interests.trim(),
          preferredCareer,
        }),
      })

      const responseText = await response.text()

let result

try {
  result = JSON.parse(responseText)
} catch {
  console.error('CAREER API RETURNED HTML:', responseText)

  throw new Error(
    `Backend returned HTML instead of JSON. Check API URL and Render deployment. HTTP ${response.status}`
  )
}

      if (!response.ok) {
        throw new Error(
          result.error || 'Could not generate career recommendations.'
        )
      }

      if (
        !Array.isArray(result.recommendations) ||
        result.recommendations.length === 0
      ) {
        throw new Error('AI did not return valid career recommendations.')
      }

      const cleanedData: CareerData = {
        recommendations: result.recommendations,
        generalAdvice: result.generalAdvice || '',
      }

      await saveStudentData({
        careerProfile: {
          skills: skills.trim(),
          interests: interests.trim(),
          preferredCareer,
        },
        careerRecommendations: cleanedData,
      })

      setCareerData(cleanedData)
    } catch (err) {
      console.error('CAREER RECOMMENDATION ERROR:', err)
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  if (loadingSaved) {
    return <div className="auth-loading">Loading Career Paths...</div>
  }

  return (
    <div className="dashboard-main careers-page">
      <div className="analysis-page-heading">
        <div>
          <p className="welcome-label">EXPLORE YOUR FUTURE</p>
          <h1 className="analysis-title">
            Career Paths <BriefcaseBusiness color="#20D3E8" />
          </h1>
          <p className="muted">
            Discover career opportunities that match your skills,
            interests, and ambitions with Gemini AI.
          </p>
        </div>

        {careerData && (
          <button
            className="analysis-reset-button"
            onClick={() => {
              setCareerData(null)
              setError('')
            }}
          >
            <RefreshCw size={16} />
            New Recommendations
          </button>
        )}
      </div>

      <div className="content-card">
        <div className="analysis-card-heading">
          <Sparkles color="#20D3E8" size={23} />
          <h3>Find your ideal career</h3>
        </div>

        <p className="muted">
          Tell us what you know and what you enjoy. Our AI will
          recommend career paths that suit you.
        </p>

        <label className="analysis-goal-heading">
          Your current skills
        </label>
        <textarea
          className="analysis-textarea"
          rows={4}
          value={skills}
          onChange={event => setSkills(event.target.value)}
          placeholder="Example: Python, React, HTML, CSS, SQL..."
        />

        <label className="analysis-goal-heading">
          Your interests
        </label>
        <textarea
          className="analysis-textarea"
          rows={3}
          value={interests}
          onChange={event => setInterests(event.target.value)}
          placeholder="Example: Building websites, artificial intelligence, solving problems..."
        />

        <label className="analysis-goal-heading">
          Preferred career (optional)
        </label>
        <select
          className="analysis-select"
          value={preferredCareer}
          onChange={event => setPreferredCareer(event.target.value)}
        >
          <option value="">Let AI suggest careers</option>
          <option value="Software Developer">Software Developer</option>
          <option value="Full Stack Developer">Full Stack Developer</option>
          <option value="AI / ML Engineer">AI / ML Engineer</option>
          <option value="Data Scientist">Data Scientist</option>
          <option value="Cybersecurity Engineer">Cybersecurity Engineer</option>
          <option value="UI / UX Designer">UI / UX Designer</option>
          <option value="Cloud Engineer">Cloud Engineer</option>
        </select>

        <button
          className="analysis-generate-button"
          onClick={generateCareers}
          disabled={!skills.trim() || !interests.trim() || loading}
        >
          {loading ? (
            <>
              <Loader2 size={20} className="spin-icon" />
              Discovering your career paths...
            </>
          ) : (
            <>
              <Sparkles size={20} />
              Generate AI Career Recommendations
              <ArrowRight size={19} />
            </>
          )}
        </button>

        <p className="analysis-helper-text">
          <Lightbulb size={14} />
          Powered by Google Gemini AI · Personalized career guidance
        </p>
      </div>

      {error && (
        <div className="content-card analysis-error">
          <AlertCircle size={21} color="#F87171" />
          <div>
            <h3>Career Recommendation Error</h3>
            <p>{error}</p>
          </div>
        </div>
      )}

      {careerData && (
        <div className="careers-results">
          <div className="analysis-page-heading">
            <div>
              <p className="welcome-label">YOUR AI CAREER REPORT</p>
              <h2>Recommended Career Paths</h2>
              <p className="muted">
                Explore the careers that match your profile.
              </p>
            </div>
          </div>

          <div className="careers-grid">
            {careerData.recommendations.map((career, index) => (
              <div className="content-card career-result-card" key={`${career.title}-${index}`}>
                <div className="career-card-top">
                  <div className="career-icon">
                    <BriefcaseBusiness size={23} />
                  </div>
                  <span className="career-match">
                    {career.matchScore}% match
                  </span>
                </div>

                <h3>{career.title}</h3>
                <p className="muted">{career.summary}</p>

                <div className="career-match-track">
                  <div
                    className="career-match-fill"
                    style={{
                      width: `${Math.min(100, Math.max(0, career.matchScore))}%`,
                    }}
                  />
                </div>

                <div className="career-card-section">
                  <h4>
                    <Target size={17} />
                    Why this career fits
                  </h4>
                  <p className="muted">{career.whyItFits}</p>
                </div>

                <div className="career-card-section">
                  <h4>
                    <GraduationCap size={17} />
                    Skills to develop
                  </h4>
                  <div className="career-skill-list">
                    {career.skillsToLearn.map((skill, skillIndex) => (
                      <span key={`${skill}-${skillIndex}`}>{skill}</span>
                    ))}
                  </div>
                </div>

                <button
                  className="mission-launch-button career-roadmap-button"
                  onClick={() =>
                    setSelectedCareer(
                      selectedCareer === index ? null : index
                    )
                  }
                >
                  <BookOpen size={17} />
                  {selectedCareer === index
                    ? 'Hide Learning Roadmap'
                    : 'View Learning Roadmap'}
                  <ArrowRight size={17} />
                </button>

                {selectedCareer === index && (
                  <div className="career-roadmap">
                    <h4>Suggested learning roadmap</h4>
                    {career.roadmap.map((step, stepIndex) => (
                      <div className="career-roadmap-step" key={stepIndex}>
                        <span>{stepIndex + 1}</span>
                        <p>{step}</p>
                      </div>
                    ))}

                    <button
                      className="mission-launch-button"
                      onClick={() => navigate('/missions')}
                    >
                      Explore Learning Missions
                      <ArrowRight size={17} />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {careerData.generalAdvice && (
            <div className="content-card career-advice">
              <h3>
                <CheckCircle2 color="#20D3E8" size={21} />
                Personalized Career Advice
              </h3>
              <p className="muted">{careerData.generalAdvice}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default Careers
