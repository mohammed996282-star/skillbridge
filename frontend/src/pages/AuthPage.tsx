
import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { Brain, Mail, Lock, User, Sparkles } from 'lucide-react'
import '../App.css'

export default function AuthPage() {
  const { session } = useAuth()
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  if (session) return <Navigate to="/" replace />

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    setError('')

    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name },
            emailRedirectTo: window.location.origin,
          },
        })

        if (error) throw error

        if (data.session) {
          setMessage('Account created successfully! Welcome to SkillBridge.')
        } else {
          setMessage('Account created! Check your email and click the confirmation link to verify your account.')
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })

        if (error) throw error
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="auth-logo"><Brain size={27} /></div>
          <h2>Skill<span>Bridge</span></h2>
        </div>

        <div className="auth-heading">
          <span className="banner-tag"><Sparkles size={14} /> YOUR AI CAREER COMPANION</span>
          <h1>{mode === 'login' ? 'Welcome back!' : 'Create your account'}</h1>
          <p className="muted">
            {mode === 'login'
              ? 'Continue your learning journey.'
              : 'Start building your skills and future.'}
          </p>
        </div>

        <div className="auth-tabs">
          <button
            className={mode === 'login' ? 'active' : ''}
            onClick={() => { setMode('login'); setError(''); setMessage('') }}
          >
            Login
          </button>
          <button
            className={mode === 'signup' ? 'active' : ''}
            onClick={() => { setMode('signup'); setError(''); setMessage('') }}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {mode === 'signup' && (
            <label>
              Full name
              <span className="auth-input">
                <User size={18} />
                <input
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Enter your name"
                  required
                />
              </span>
            </label>
          )}

          <label>
            Email address
            <span className="auth-input">
              <Mail size={18} />
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="student@example.com"
                required
              />
            </span>
          </label>

          <label>
            Password
            <span className="auth-input">
              <Lock size={18} />
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter your password"
                minLength={6}
                required
              />
            </span>
          </label>

          {error && <p className="auth-error">{error}</p>}
          {message && <p className="auth-success">{message}</p>}

          <button className="auth-submit" disabled={loading}>
            {loading
              ? 'Please wait...'
              : mode === 'login'
                ? 'Login to SkillBridge'
                : 'Create Student Account'}
          </button>
        </form>

        <p className="auth-switch">
          {mode === 'login' ? "New to SkillBridge? " : 'Already registered? '}
          <button onClick={() => {
            setMode(mode === 'login' ? 'signup' : 'login')
            setError('')
            setMessage('')
          }}>
            {mode === 'login' ? 'Create an account' : 'Login'}
          </button>
        </p>

        <p className="auth-footer">© 2026 SkillBridge · Learn. Build. Grow.</p>
      </div>
    </div>
  )
}
