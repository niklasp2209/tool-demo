import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { getSessionRole, type SessionRole } from '../sessionRole'

export function RequireRole({
  role,
  children,
}: {
  role: SessionRole
  children: ReactNode
}) {
  const current = getSessionRole()
  if (!current) {
    return <Navigate to="/dashboard" replace />
  }
  if (current !== role) {
    return <Navigate to={current === 'admin' ? '/admin' : '/play'} replace />
  }
  return children
}
