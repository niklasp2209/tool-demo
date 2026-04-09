const PLAYER_NAME_KEY = 'pietsmiet-player-name'

export function getPlayerName(): string {
  return sessionStorage.getItem(PLAYER_NAME_KEY)?.trim() ?? ''
}

export function setPlayerName(raw: string): void {
  const t = raw.trim()
  if (t.length < 1 || t.length > 48) {
    throw new Error('Name: 1–48 Zeichen.')
  }
  sessionStorage.setItem(PLAYER_NAME_KEY, t)
}

export function clearPlayerName(): void {
  sessionStorage.removeItem(PLAYER_NAME_KEY)
}
