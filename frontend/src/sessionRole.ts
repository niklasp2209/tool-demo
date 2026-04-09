export type SessionRole = 'admin' | 'player'

const STORAGE_KEY = 'pietsmiet-role'

export function getSessionRole(): SessionRole | null {
  const v = sessionStorage.getItem(STORAGE_KEY)
  if (v === 'admin' || v === 'player') {
    return v
  }
  return null
}

export function setSessionRole(role: SessionRole): void {
  sessionStorage.setItem(STORAGE_KEY, role)
}

export function clearSessionRole(): void {
  sessionStorage.removeItem(STORAGE_KEY)
}
