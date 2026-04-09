import { useEffect, useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export default function LoginPage() {
  const {
    ready,
    authenticated,
    connectionError,
    authError,
    busy,
    login,
    clearAuthError,
  } = useAuth()
  const [password, setPassword] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    clearAuthError()
  }, [clearAuthError])

  if (!ready) {
    return (
      <div className="shell">
        <p className="muted">Lade…</p>
      </div>
    )
  }

  if (authenticated) {
    return <Navigate to="/" replace />
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const ok = await login(password)
    if (ok) {
      setPassword('')
      navigate('/dashboard', { replace: true })
    }
  }

  return (
    <div className="shell">
      <header className="header">
        <h1>PietSmiet Companion</h1>
        <p className="muted">Zugang nur mit Passwort.</p>
      </header>
      <form className="card" onSubmit={onSubmit}>
        {connectionError ? (
          <p className="error">
            Verbindung zum Server fehlgeschlagen. Läuft das Backend?
          </p>
        ) : null}
        <label className="field">
          <span>Passwort</span>
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(ev) => setPassword(ev.target.value)}
            disabled={busy}
          />
        </label>
        {authError ? <p className="error">{authError}</p> : null}
        <button type="submit" className="primary" disabled={busy}>
          Zugang
        </button>
      </form>
    </div>
  )
}
