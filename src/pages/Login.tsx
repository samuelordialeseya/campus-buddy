import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

type Mode = 'signin' | 'signup'

export function Login() {
  const { user, loading, authError, signIn, signUp, signInWithGoogle, clearError } = useAuth()
  const [mode, setMode] = useState<Mode>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [busy, setBusy] = useState(false)

  if (loading) {
    return (
      <div className="cb-auth-splash" role="status">
        <div className="cb-auth-splash__orb" />
        <p>Loading…</p>
      </div>
    )
  }

  if (user) {
    return <Navigate to="/" replace />
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    clearError()
    setBusy(true)
    try {
      if (mode === 'signup') {
        await signUp(email, password, displayName)
      } else {
        await signIn(email, password)
      }
    } finally {
      setBusy(false)
    }
  }

  const onGoogle = async () => {
    clearError()
    setBusy(true)
    try {
      await signInWithGoogle()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="cb-login-page">
      <div className="cb-login-card cb-animate-in">
        <div className="cb-login-brand">
          <span className="cb-login-logo">Campus Buddy</span>
          <p className="cb-muted">AI-powered academic workspace</p>
        </div>

        <div className="cb-login-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signin'}
            className={mode === 'signin' ? 'is-active' : ''}
            onClick={() => {
              setMode('signin')
              clearError()
            }}
          >
            Sign in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            className={mode === 'signup' ? 'is-active' : ''}
            onClick={() => {
              setMode('signup')
              clearError()
            }}
          >
            Create account
          </button>
        </div>

        <form className="cb-login-form" onSubmit={(e) => void onSubmit(e)}>
          {mode === 'signup' && (
            <label className="cb-field">
              <span>Display name</span>
              <input
                className="cb-input"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                autoComplete="name"
                placeholder="Alex"
              />
            </label>
          )}
          <label className="cb-field">
            <span>Email</span>
            <input
              className="cb-input"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </label>
          <label className="cb-field">
            <span>Password</span>
            <input
              className="cb-input"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            />
          </label>

          {authError && <p className="cb-auth-error">{authError}</p>}

          <button type="submit" className="cb-btn cb-btn--primary cb-btn--block" disabled={busy}>
            {mode === 'signup' ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <div className="cb-login-divider">
          <span>or</span>
        </div>

        <button type="button" className="cb-btn cb-btn--google cb-btn--block" disabled={busy} onClick={() => void onGoogle()}>
          <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
            <path
              fill="#FFC107"
              d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"
            />
            <path
              fill="#FF3D00"
              d="m6.306 14.691 6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"
            />
            <path
              fill="#4CAF50"
              d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"
            />
            <path
              fill="#1976D2"
              d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"
            />
          </svg>
          Continue with Google
        </button>
      </div>
    </div>
  )
}
