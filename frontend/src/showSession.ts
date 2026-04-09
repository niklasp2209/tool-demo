const SHOW_ID_KEY = 'pietsmiet-show-id'

const PATTERN = /^[a-zA-Z0-9_-]{1,48}$/

export function normalizeShowId(raw: string): string {
  const t = raw.trim()
  if (!PATTERN.test(t)) {
    throw new Error(
      'Show-Code: 1–48 Zeichen, nur Buchstaben, Ziffern, _ und -',
    )
  }
  return t
}

export function getShowId(): string {
  const v = sessionStorage.getItem(SHOW_ID_KEY)
  if (!v) {
    return ''
  }
  try {
    return normalizeShowId(v)
  } catch {
    return ''
  }
}

export function setShowId(id: string): void {
  sessionStorage.setItem(SHOW_ID_KEY, normalizeShowId(id))
}

export function clearShowId(): void {
  sessionStorage.removeItem(SHOW_ID_KEY)
}
