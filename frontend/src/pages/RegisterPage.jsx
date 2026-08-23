import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authApi } from '../api'
import { useAuth } from '../AuthContext'

export default function RegisterPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (password !== confirm) { setError('Passwords do not match'); return }
    if (password.length < 8) { setError('Password must be at least 8 characters'); return }
    setLoading(true)
    try {
      const data = await authApi.register(email, password)
      login(data.token)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const benefits = [
    { icon: 'check', text: 'Free forever — no credit card' },
    { icon: 'ai',    text: 'AI-powered personalized tips' },
    { icon: 'chart', text: 'Real-time emissions dashboard' },
  ]

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-left-brand">
          <img src="/placeholder.png" alt="EcoPulse" />
          EcoPulse
        </div>
        <div className="auth-left-content">
          <h2 className="auth-left-title">Start your eco journey today.</h2>
          <p className="auth-left-subtitle">
            Create your free account and begin tracking your carbon footprint with
            AI-powered insights and gamified sustainability challenges.
          </p>
          <div style={{ marginTop: '32px' }}>
            {benefits.map(item => (
              <div key={item.text} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px', color: 'rgba(255,255,255,0.85)', fontSize: '0.9rem' }}>
                <img src={`/icons/icon-${item.icon}.png`} alt={item.icon} className="icon icon-sm" style={{ filter: 'brightness(0) invert(1)' }} />
                {item.text}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form-wrap">
          <h1 className="auth-form-title">Create account</h1>
          <p className="auth-form-subtitle">Join EcoPulse and start making an impact</p>

          {error && <div className="alert alert-error" style={{ marginBottom: '20px' }}>{error}</div>}

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">Email address</label>
              <input id="reg-email" className="form-input" type="email" placeholder="you@example.com"
                value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email" />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-password">Password</label>
              <input id="reg-password" className="form-input" type="password" placeholder="At least 8 characters"
                value={password} onChange={e => setPassword(e.target.value)} required autoComplete="new-password" />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-confirm">Confirm password</label>
              <input id="reg-confirm" className="form-input" type="password" placeholder="Repeat your password"
                value={confirm} onChange={e => setConfirm(e.target.value)} required autoComplete="new-password" />
            </div>
            <button id="register-submit" type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? 'Creating account…' : 'Create account'}
            </button>
          </form>

          <div className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
