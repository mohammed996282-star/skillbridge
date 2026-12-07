
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  UserRound,
  Trophy,
  Target,
  Code2,
  Sparkles,
  BriefcaseBusiness,
  ExternalLink,
  Loader2,
  Globe,
  ArrowLeft,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import '../App.css'

type PublicProfile = {
  name?: string
  role?: string
  bio?: string
}

type PublicProject = {
  id: string
  title: string
  description?: string
  technologies?: string
  link?: string
}

type PublicContent = {
  profile?: PublicProfile
  projects?: PublicProject[]
  skills?: string[]
  readinessScore?: number
  completedMissions?: number
  earnedXP?: number
  achievements?: string[]
  careerAdvice?: string
}

export default function PublicPortfolio() {
  const { slug } = useParams()

  const [portfolio, setPortfolio] = useState<PublicContent | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadPublicPortfolio() {
      setLoading(true)
      setError('')
      setNotFound(false)

      try {
        if (!slug) {
          setNotFound(true)
          return
        }

        const { data, error: fetchError } = await supabase
          .from('public_portfolios')
          .select('content')
          .eq('public_slug', slug)
          .eq('is_public', true)
          .maybeSingle()

        if (fetchError) throw fetchError

        if (!data || !data.content) {
          if (active) setNotFound(true)
          return
        }

        if (active) {
          setPortfolio(data.content as PublicContent)
        }
      } catch (err) {
        console.error('Public portfolio error:', err)

        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load this portfolio.'
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadPublicPortfolio()

    return () => {
      active = false
    }
  }, [slug])

  if (loading) {
    return (
      <main className="public-page">
        <div className="public-loading">
          <Loader2 size={30} className="spin" />
          <p>Loading portfolio...</p>
        </div>
      </main>
    )
  }

  if (notFound || error || !portfolio) {
    return (
      <main className="public-page">
        <div className="public-not-found content-card">
          <Globe size={36} />
          <h1>
            {notFound ? 'Portfolio not found' : 'Unable to load portfolio'}
          </h1>
          <p className="muted">
            {error ||
              'This portfolio may be private, unpublished, or the link may be incorrect.'}
          </p>
          <Link to="/login" className="public-back-link">
            <ArrowLeft size={17} />
            Go to SkillBridge
          </Link>
        </div>
      </main>
    )
  }

  const profile = portfolio.profile ?? {}
  const projects = Array.isArray(portfolio.projects)
    ? portfolio.projects
    : []
  const skills = Array.isArray(portfolio.skills)
    ? portfolio.skills
    : []
  const achievements = Array.isArray(portfolio.achievements)
    ? portfolio.achievements
    : []

  const readinessScore = Math.max(
    0,
    Math.min(100, Number(portfolio.readinessScore) || 0)
  )

  const safeProjectUrl = (url?: string) => {
    if (!url) return null

    try {
      const parsed = new URL(url)
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.href
      }
    } catch {
      return null
    }

    return null
  }

  return (
    <main className="public-page">
      <nav className="public-navbar">
        <Link to="/login" className="public-brand">
          <span className="public-brand-icon">
            <Sparkles size={19} />
          </span>
          SkillBridge
        </Link>

        <span className="public-navbar-label">
          <Globe size={15} />
          Public Student Portfolio
        </span>
      </nav>

      <div className="public-portfolio-container">

        {/* PROFILE HERO */}

        <section className="public-hero">
          <div className="public-avatar">
            <UserRound size={42} />
          </div>

          <div className="public-hero-content">
            <p className="welcome-label">STUDENT PORTFOLIO</p>

            <h1>{profile.name || 'Student'}</h1>

            {profile.role && (
              <h2>{profile.role}</h2>
            )}

            {profile.bio && (
              <p className="public-bio">{profile.bio}</p>
            )}

            <span className="public-verified-label">
              <Globe size={14} />
              Publicly shared on SkillBridge
            </span>
          </div>
        </section>

        {/* CAREER STATISTICS */}

        <section className="public-stats-grid">
          <div className="public-stat-card">
            <Target size={23} />
            <h2>{readinessScore}/100</h2>
            <p>Career Readiness</p>
          </div>

          <div className="public-stat-card">
            <Trophy size={23} />
            <h2>{Number(portfolio.completedMissions) || 0}</h2>
            <p>Completed Missions</p>
          </div>

          <div className="public-stat-card">
            <Sparkles size={23} />
            <h2>{Number(portfolio.earnedXP) || 0}</h2>
            <p>XP Earned</p>
          </div>

          <div className="public-stat-card">
            <Code2 size={23} />
            <h2>{projects.length}</h2>
            <p>Projects</p>
          </div>
        </section>

        {/* SKILLS */}

        <section className="content-card public-section">
          <div className="public-section-heading">
            <div>
              <p className="welcome-label">TECHNICAL EXPERTISE</p>
              <h2>Skills & Strengths</h2>
            </div>
            <Sparkles size={23} />
          </div>

          {skills.length === 0 ? (
            <p className="muted">
              No skills have been added to this portfolio yet.
            </p>
          ) : (
            <div className="public-skill-list">
              {skills.map((skill, index) => (
                <span className="portfolio-skill-tag" key={`${skill}-${index}`}>
                  <Sparkles size={14} />
                  {skill}
                </span>
              ))}
            </div>
          )}

          <div className="public-readiness">
            <div className="mission-progress-heading">
              <span>Career Readiness</span>
              <strong>{readinessScore}%</strong>
            </div>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${readinessScore}%` }}
              />
            </div>
          </div>
        </section>

        {/* PROJECTS */}

        <section className="content-card public-section">
          <div className="public-section-heading">
            <div>
              <p className="welcome-label">PROOF OF SKILLS</p>
              <h2>Featured Projects</h2>
            </div>
            <BriefcaseBusiness size={24} />
          </div>

          {projects.length === 0 ? (
            <p className="muted">
              No projects have been shared yet.
            </p>
          ) : (
            <div className="public-project-grid">
              {projects.map((project, index) => {
                const projectUrl = safeProjectUrl(project.link)

                return (
                  <article
                    className="public-project-card"
                    key={project.id || index}
                  >
                    <div className="portfolio-project-icon">
                      <Code2 size={23} />
                    </div>

                    <h3>{project.title}</h3>

                    {project.description && (
                      <p className="muted">{project.description}</p>
                    )}

                    {project.technologies && (
                      <div className="public-skill-list">
                        {project.technologies
                          .split(',')
                          .map((tech, techIndex) => (
                            <span
                              className="portfolio-skill-tag"
                              key={techIndex}
                            >
                              {tech.trim()}
                            </span>
                          ))}
                      </div>
                    )}

                    {projectUrl && (
                      <a
                        className="public-project-link"
                        href={projectUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View Project
                        <ExternalLink size={15} />
                      </a>
                    )}
                  </article>
                )
              })}
            </div>
          )}
        </section>

        {/* ACHIEVEMENTS */}

        <section className="content-card public-section">
          <div className="public-section-heading">
            <div>
              <p className="welcome-label">LEARNING JOURNEY</p>
              <h2>Achievements</h2>
            </div>
            <Trophy size={24} />
          </div>

          {achievements.length === 0 ? (
            <p className="muted">
              Achievements will appear here as they are unlocked.
            </p>
          ) : (
            <div className="public-achievements">
              {achievements.map((achievement, index) => (
                <div className="public-achievement" key={index}>
                  <Trophy size={21} />
                  <strong>{achievement}</strong>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* CAREER ADVICE */}

        {portfolio.careerAdvice && (
          <section className="content-card public-section">
            <div className="public-section-heading">
              <h2>
                <Sparkles size={21} />
                Career Guidance
              </h2>
            </div>
            <p className="muted">{portfolio.careerAdvice}</p>
          </section>
        )}

      </div>

      <footer className="public-footer">
        <p>
          Built with <strong>SkillBridge</strong> · AI-powered career intelligence
        </p>
      </footer>
    </main>
  )
}
