export type AuthStatus = { authenticated: boolean }

const jsonHeaders = { 'Content-Type': 'application/json' } as const

export async function fetchAuthStatus(): Promise<AuthStatus> {
  const res = await fetch('/api/auth/status', { credentials: 'include' })
  if (!res.ok) {
    throw new Error('Status-Anfrage fehlgeschlagen')
  }
  return res.json() as Promise<AuthStatus>
}

export async function loginRequest(password: string): Promise<boolean> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    credentials: 'include',
    headers: jsonHeaders,
    body: JSON.stringify({ password }),
  })
  return res.ok
}

export async function logoutRequest(): Promise<void> {
  await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' })
}
