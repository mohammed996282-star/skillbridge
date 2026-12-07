
import { useCallback, useEffect, useState } from 'react'
import {
  UserRound,
  Trophy,
  Target,
  Code2,
  Plus,
  Trash2,
  ExternalLink,
  Sparkles,
  BriefcaseBusiness,
  Loader2,
  Save,
  X,
  Pencil,
  Globe,
  Copy,
  Lock,
} from 'lucide-react'

import {
  loadStudentData,
  saveStudentData,
} from '../lib/studentData'

import { supabase } from '../lib/supabase'
import '../App.css'

type Project = {
  id: string
  title: string
  description: string
  technologies: string
  link: string
}

type Mission = {
  title: string
  skill: string
}

type Analysis = {
  readinessScore?: number
  strengths?: string[]
  advice?: string
  missions?: Mission[]
  gaps?: {
    skill: string
    currentLevel: number
    targetLevel: number
  }[]
}

type Profile = {
  name: string
  role: string
  bio: string
}

const emptyProfile: Profile = {
  name: '',
  role: '',
  bio: '',
}

export default function Portfolio() {
  const [profile, setProfile] = useState<Profile>(emptyProfile)
  const [projects, setProjects] = useState<Project[]>([])
  const [analysis, setAnalysis] = useState<Analysis | null>(null)
  const [progress, setProgress] = useState<Record<string, number>>({})

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [publishing, setPublishing] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  const [publicSlug, setPublicSlug] = useState('')
  const [isPublic, setIsPublic] = useState(false)

  const [projectForm, setProjectForm] = useState({
    title: '',
    description: '',
    technologies: '',
    link: '',
  })

  const loadPortfolio = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const data = await loadStudentData()

      const savedProfile = data.portfolioProfile as Profile | undefined

      setProfile(
        savedProfile && typeof savedProfile === 'object'
          ? { ...emptyProfile, ...savedProfile }
          : emptyProfile
      )

      setProjects(
        Array.isArray(data.portfolioProjects)
          ? data.portfolioProjects as Project[]
          : []
      )

      setAnalysis(
        data.analysis && typeof data.analysis === 'object'
          ? data.analysis as Analysis
          : null
      )

      setProgress(
        data.workspaceProgress &&
          typeof data.workspaceProgress === 'object'
          ? data.workspaceProgress as Record<string, number>
          : {}
      )

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError) throw userError

      if (user) {
        const { data: publicData, error: publicError } = await supabase
          .from('public_portfolios')
          .select('public_slug, is_public')
          .eq('user_id', user.id)
          .maybeSingle()

        if (publicError) throw publicError

        setPublicSlug(publicData?.public_slug ?? '')
        setIsPublic(publicData?.is_public ?? false)
      }
    } catch (err) {
      console.error('Portfolio loading error:', err)

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load your portfolio.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadPortfolio()
  }, [loadPortfolio])

  const completedMissions = Object.values(progress).filter(
    value => Number(value) >= 100
  ).length

  const earnedXP = completedMissions * 250

  const resetProjectForm = () => {
    setProjectForm({
      title: '',
      description: '',
      technologies: '',
      link: '',
    })

    setEditingId(null)
    setShowForm(false)
  }

  const saveProject = async () => {
    if (!projectForm.title.trim() || saving) return

    const updatedProjects = editingId
      ? projects.map(project =>
          project.id === editingId
            ? { ...project, ...projectForm }
            : project
        )
      : [
          ...projects,
          {
            id: crypto.randomUUID(),
            ...projectForm,
          },
        ]

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      await saveStudentData({
        portfolioProjects: updatedProjects,
      })

      setProjects(updatedProjects)
      resetProjectForm()
      setSuccess('Project saved successfully!')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save your project.'
      )
    } finally {
      setSaving(false)
    }
  }

  const editProject = (project: Project) => {
    setProjectForm({
      title: project.title,
      description: project.description,
      technologies: project.technologies,
      link: project.link,
    })

    setEditingId(project.id)
    setShowForm(true)
  }

  const deleteProject = async (id: string) => {
    if (saving) return

    const updatedProjects = projects.filter(
      project => project.id !== id
    )

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      await saveStudentData({
        portfolioProjects: updatedProjects,
      })

      setProjects(updatedProjects)
      setSuccess('Project deleted successfully!')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to delete your project.'
      )
    } finally {
      setSaving(false)
    }
  }

  const saveProfile = async () => {
    if (saving) return

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      await saveStudentData({
        portfolioProfile: profile,
      })

      setSuccess('Profile saved successfully!')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save your profile.'
      )
    } finally {
      setSaving(false)
    }
  }

  // Publish or update public portfolio
  const publishPortfolio = async () => {
    if (publishing) return

    if (!profile.name.trim()) {
      setError('Please enter your name before publishing.')
      return
    }

    setPublishing(true)
    setError('')
    setSuccess('')

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError) throw userError
      if (!user) throw new Error('Please log in first.')

      const slug =
        publicSlug ||
        `${profile.name
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || 'student'}-${crypto
          .randomUUID()
          .slice(0, 8)}`

      const content = {
        profile,
        projects,
        skills: analysis?.strengths ?? [],
        readinessScore: analysis?.readinessScore ?? 0,
        completedMissions,
        earnedXP,
        achievements: [
          ...(completedMissions >= 1 ? ['First Mission'] : []),
          ...(completedMissions >= 3 ? ['Mission Master'] : []),
          ...(projects.length >= 1 ? ['Builder'] : []),
        ],
        careerAdvice: analysis?.advice ?? '',
      }

      const { error: saveError } = await supabase
        .from('public_portfolios')
        .upsert(
          {
            user_id: user.id,
            public_slug: slug,
            content,
            is_public: true,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id' }
        )

      if (saveError) throw saveError

      setPublicSlug(slug)
      setIsPublic(true)
      setSuccess('Your portfolio is now public!')
    } catch (err) {
      console.error('Publishing error:', err)

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to publish your portfolio.'
      )
    } finally {
      setPublishing(false)
    }
  }

  // Unpublish portfolio
  const unpublishPortfolio = async () => {
    if (publishing) return

    setPublishing(true)
    setError('')
    setSuccess('')

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError) throw userError
      if (!user) throw new Error('Please log in first.')

      const { error: updateError } = await supabase
        .from('public_portfolios')
        .update({
          is_public: false,
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', user.id)

      if (updateError) throw updateError

      setIsPublic(false)
      setSuccess('Your portfolio is now private.')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to unpublish your portfolio.'
      )
    } finally {
      setPublishing(false)
    }
  }

  // Copy public portfolio link
  const sharePortfolio = async () => {
    if (!publicSlug) return

    const url = `${window.location.origin}/p/${publicSlug}`

    try {
      await navigator.clipboard.writeText(url)
      setSuccess('Portfolio link copied successfully!')
      setError('')
    } catch {
      setError(
        'Unable to copy automatically. You can copy the URL from the field.'
      )
    }
  }

  const strengths = analysis?.strengths ?? []
  const gaps = analysis?.gaps ?? []

  if (loading) {
    return (
      <div className="page-container">
        <div className="content-card">
          <Loader2 className="spin" />
          <p className="muted">Loading your portfolio...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="page-container portfolio-page">

      <div className="workspace-section-heading">
        <div>
          <p className="welcome-label">YOUR PROFESSIONAL IDENTITY</p>
          <h1>My Portfolio</h1>
          <p className="muted">
            Showcase your skills, projects and achievements.
          </p>
        </div>

        <button
          className="mission-launch-button"
          onClick={() => window.print()}
        >
          <ExternalLink size={17} />
          Print Portfolio
        </button>
      </div>

      {error && (
        <div className="content-card">
          <p className="workspace-error">{error}</p>
        </div>
      )}

      {success && (
        <div className="content-card">
          <p>{success}</p>
        </div>
      )}

      {/* PUBLIC PORTFOLIO */}

      <section className="content-card portfolio-section">
        <div className="workspace-section-heading">
          <div>
            <p className="welcome-label">SHARE YOUR ACHIEVEMENTS</p>
            <h2>Public Portfolio</h2>
            <p className="muted">
              Let recruiters and others explore your skills and projects.
            </p>
          </div>

          <Globe size={24} />
        </div>

        <div className="public-portfolio-status">
          <span
            className={`public-status-dot ${isPublic ? 'online' : ''}`}
          />
          {isPublic
            ? 'Your portfolio is public'
            : 'Your portfolio is private'}
        </div>

        {isPublic && publicSlug && (
          <div className="public-portfolio-link">
            <input
              className="portfolio-input"
              readOnly
              value={`${window.location.origin}/p/${publicSlug}`}
            />

            <button
              className="mission-launch-button"
              onClick={sharePortfolio}
            >
              <Copy size={16} />
              Copy Link
            </button>
          </div>
        )}

        <div className="public-portfolio-actions">
          {!isPublic ? (
            <button
              className="mission-launch-button"
              onClick={publishPortfolio}
              disabled={publishing || !profile.name.trim()}
            >
              {publishing ? (
                <Loader2 size={17} className="spin" />
              ) : (
                <Sparkles size={17} />
              )}

              {publishing ? 'Publishing...' : 'Publish Portfolio'}
            </button>
          ) : (
            <>
              <button
                className="mission-launch-button"
                onClick={publishPortfolio}
                disabled={publishing}
              >
                {publishing ? (
                  <Loader2 size={17} className="spin" />
                ) : (
                  <Save size={17} />
                )}

                Update Published Portfolio
              </button>

              <button
                className="public-unpublish-button"
                onClick={unpublishPortfolio}
                disabled={publishing}
              >
                <Lock size={16} />
                Make Private
              </button>
            </>
          )}
        </div>

        <p className="muted public-portfolio-note">
          Only the profile, projects, skills and achievements selected
          for your public portfolio are shared. Your account and private
          learning records are not published.
        </p>
      </section>

      {/* STUDENT PROFILE */}

      <section className="content-card portfolio-profile-card">
        <div className="portfolio-avatar">
          <UserRound size={34} />
        </div>

        <div className="portfolio-profile-content">
          <p className="welcome-label">STUDENT PROFILE</p>

          <input
            className="portfolio-input"
            placeholder="Your full name"
            value={profile.name}
            onChange={event =>
              setProfile({
                ...profile,
                name: event.target.value,
              })
            }
          />

          <input
            className="portfolio-input"
            placeholder="Your target role (e.g. Frontend Developer)"
            value={profile.role}
            onChange={event =>
              setProfile({
                ...profile,
                role: event.target.value,
              })
            }
          />

          <textarea
            className="submission-textarea"
            placeholder="Write a short professional introduction about yourself..."
            rows={3}
            value={profile.bio}
            onChange={event =>
              setProfile({
                ...profile,
                bio: event.target.value,
              })
            }
          />

          <button
            className="mission-launch-button"
            onClick={saveProfile}
            disabled={saving}
          >
            <Save size={16} />
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </section>

      {/* STATISTICS */}

      <section className="stats-grid">
        <div className="stat-card">
          <Target />
          <h2>{analysis?.readinessScore ?? 0}/100</h2>
          <p>Career Readiness</p>
        </div>

        <div className="stat-card">
          <Trophy />
          <h2>{completedMissions}</h2>
          <p>Completed Missions</p>
        </div>

        <div className="stat-card">
          <Sparkles />
          <h2>{earnedXP}</h2>
          <p>XP Earned</p>
        </div>

        <div className="stat-card">
          <Code2 />
          <h2>{projects.length}</h2>
          <p>Projects</p>
        </div>
      </section>

      {/* SKILLS */}

      <section className="content-card portfolio-section">
        <div className="workspace-section-heading">
          <div>
            <p className="welcome-label">YOUR TECHNICAL EXPERTISE</p>
            <h2>Skills & Strengths</h2>
          </div>
          <Sparkles size={23} />
        </div>

        {strengths.length === 0 && gaps.length === 0 ? (
          <p className="muted">
            Complete your AI Skill Analysis to display your skills here.
          </p>
        ) : (
          <>
            <div className="portfolio-skill-list">
              {strengths.map((strength, index) => (
                <span className="portfolio-skill-tag" key={index}>
                  <Sparkles size={14} />
                  {strength}
                </span>
              ))}
            </div>

            {gaps.map((gap, index) => (
              <div
                className="portfolio-gap"
                key={`${gap.skill}-${index}`}
              >
                <div className="mission-progress-heading">
                  <span>{gap.skill}</span>
                  <strong>{gap.currentLevel}%</strong>
                </div>

                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${Math.max(
                        0,
                        Math.min(100, gap.currentLevel)
                      )}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </>
        )}
      </section>

      {/* PROJECTS */}

      <section className="content-card portfolio-section">
        <div className="workspace-section-heading">
          <div>
            <p className="welcome-label">PROOF OF SKILLS</p>
            <h2>My Projects</h2>
          </div>

          <button
            className="mission-launch-button"
            onClick={() => {
              if (showForm) {
                resetProjectForm()
              } else {
                setShowForm(true)
              }
            }}
          >
            {showForm ? <X size={17} /> : <Plus size={17} />}
            {showForm ? 'Cancel' : 'Add Project'}
          </button>
        </div>

        {showForm && (
          <div className="portfolio-project-form">
            <h3>{editingId ? 'Edit Project' : 'Add New Project'}</h3>

            <input
              className="portfolio-input"
              placeholder="Project title *"
              value={projectForm.title}
              onChange={event =>
                setProjectForm({
                  ...projectForm,
                  title: event.target.value,
                })
              }
            />

            <textarea
              className="submission-textarea"
              placeholder="Describe your project..."
              rows={3}
              value={projectForm.description}
              onChange={event =>
                setProjectForm({
                  ...projectForm,
                  description: event.target.value,
                })
              }
            />

            <input
              className="portfolio-input"
              placeholder="Technologies (e.g. React, TypeScript, Supabase)"
              value={projectForm.technologies}
              onChange={event =>
                setProjectForm({
                  ...projectForm,
                  technologies: event.target.value,
                })
              }
            />

            <input
              className="portfolio-input"
              type="url"
              placeholder="Project URL (optional)"
              value={projectForm.link}
              onChange={event =>
                setProjectForm({
                  ...projectForm,
                  link: event.target.value,
                })
              }
            />

            <button
              className="mission-launch-button"
              onClick={saveProject}
              disabled={!projectForm.title.trim() || saving}
            >
              <Save size={17} />
              {saving ? 'Saving...' : 'Save Project'}
            </button>
          </div>
        )}

        {projects.length === 0 ? (
          <div className="portfolio-empty">
            <BriefcaseBusiness size={32} />
            <h3>No projects added yet</h3>
            <p className="muted">
              Add your first project to showcase your practical skills.
            </p>
          </div>
        ) : (
          <div className="portfolio-project-grid">
            {projects.map(project => (
              <article
                className="portfolio-project-card"
                key={project.id}
              >
                <div className="portfolio-project-icon">
                  <Code2 size={23} />
                </div>

                <h3>{project.title}</h3>

                <p className="muted">{project.description}</p>

                {project.technologies && (
                  <div className="portfolio-skill-list">
                    {project.technologies
                      .split(',')
                      .map((tech, index) => (
                        <span
                          className="portfolio-skill-tag"
                          key={index}
                        >
                          {tech.trim()}
                        </span>
                      ))}
                  </div>
                )}

                <div className="portfolio-project-actions">
                  {project.link && (
                    <a
                      href={project.link}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink size={15} />
                      View Project
                    </a>
                  )}

                  <button
                    onClick={() => editProject(project)}
                    disabled={saving}
                    aria-label={`Edit ${project.title}`}
                  >
                    <Pencil size={15} />
                  </button>

                  <button
                    onClick={() => deleteProject(project.id)}
                    disabled={saving}
                    aria-label={`Delete ${project.title}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* ACHIEVEMENTS */}

      <section className="content-card portfolio-section">
        <div className="workspace-section-heading">
          <div>
            <p className="welcome-label">YOUR LEARNING ACHIEVEMENTS</p>
            <h2>Achievements</h2>
          </div>
          <Trophy size={24} />
        </div>

        <div className="portfolio-achievements">
          <div
            className={`achievement-card ${
              completedMissions >= 1 ? 'unlocked' : ''
            }`}
          >
            <Trophy size={26} />
            <strong>First Mission</strong>
            <span>
              {completedMissions >= 1
                ? 'Unlocked'
                : 'Complete 1 mission'}
            </span>
          </div>

          <div
            className={`achievement-card ${
              completedMissions >= 3 ? 'unlocked' : ''
            }`}
          >
            <Target size={26} />
            <strong>Mission Master</strong>
            <span>
              {completedMissions >= 3
                ? 'Unlocked'
                : 'Complete 3 missions'}
            </span>
          </div>

          <div
            className={`achievement-card ${
              projects.length >= 1 ? 'unlocked' : ''
            }`}
          >
            <Code2 size={26} />
            <strong>Builder</strong>
            <span>
              {projects.length >= 1
                ? 'Unlocked'
                : 'Add your first project'}
            </span>
          </div>
        </div>
      </section>

      {/* AI CAREER ADVICE */}

      {analysis?.advice && (
        <section className="content-card portfolio-section">
          <h2>
            <Sparkles size={20} />
            Career Advice
          </h2>
          <p className="muted">{analysis.advice}</p>
        </section>
      )}
    </div>
  )
}
