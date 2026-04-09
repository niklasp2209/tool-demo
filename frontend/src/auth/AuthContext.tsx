import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { fetchAuthStatus, loginRequest, logoutRequest } from '../authApi'
import { clearPlayerName } from '../playerProfile'
import { clearSessionRole } from '../sessionRole'
import { clearShowId } from '../showSession'

type AuthContextValue = {
  ready: boolean
  authenticated: boolean
  connectionError: boolean
  authError: string | null
  busy: boolean
  refresh: () => Promise<void>
  login: (password: string) => Promise<boolean>
  logout: () => Promise<void>
  clearAuthError: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false)
  const [authenticated, setAuthenticated] = useState(false)
  const [connectionError, setConnectionError] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const refresh = useCallback(async () => {
    const s = await fetchAuthStatus()
    setAuthenticated(s.authenticated)
  }, [])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        await refresh()
        if (!cancelled) {
          setConnectionError(false)
        }
      } catch {
        if (!cancelled) {
          setConnectionError(true)
        }
      } finally {
        if (!cancelled) {
          setReady(true)
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [refresh])

  const login = useCallback(async (password: string) => {
    setBusy(true)
    setAuthError(null)
    try {
      const ok = await loginRequest(password)
      if (ok) {
        setAuthenticated(true)
        return true
      }
      setAuthError('Zugang verweigert. Passwort prüfen.')
      return false
    } catch {
      setAuthError('Anmeldung fehlgeschlagen.')
      return false
    } finally {
      setBusy(false)
    }
  }, [])

  const logout = useCallback(async () => {
    setBusy(true)
    try {
      await logoutRequest()
      clearSessionRole()
      clearPlayerName()
      clearShowId()
      setAuthenticated(false)
    } catch {
      setAuthError('Abmelden fehlgeschlagen.')
    } finally {
      setBusy(false)
    }
  }, [])

  const clearAuthError = useCallback(() => {
    setAuthError(null)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        ready,
        authenticated,
        connectionError,
        authError,
        busy,
        refresh,
        login,
        logout,
        clearAuthError,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth nur innerhalb von AuthProvider')
  }
  return ctx
}
