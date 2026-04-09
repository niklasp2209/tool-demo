import { Navigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export function HomeRedirect() {
  const { ready, authenticated } = useAuth()

  if (!ready) {
    return (
      <div className="shell">
        <p className="muted">Lade…</p>
      </div>
    )
  }

  if (!authenticated) {
    return <Navigate to="/login" replace />
  }

  return <Navigate to="/dashboard" replace />
}
