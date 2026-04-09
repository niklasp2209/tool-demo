import type { SessionRole } from './sessionRole'

export async function postSessionRole(role: SessionRole): Promise<void> {
  const res = await fetch('/api/session/role', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role }),
  })
  if (!res.ok) {
    throw new Error('Rolle auf dem Server nicht gespeichert')
  }
}

export async function deleteSessionRole(): Promise<void> {
  const res = await fetch('/api/session/role', {
    method: 'DELETE',
    credentials: 'include',
  })
  if (!res.ok) {
    throw new Error('Rolle konnte nicht gelöscht werden')
  }
}
