export async function createShow(
  showId: string,
  catalogId?: string | null,
): Promise<'created' | 'conflict'> {
  const res = await fetch('/api/shows', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ showId, catalogId: catalogId ?? null }),
  })
  if (res.status === 201) {
    return 'created'
  }
  if (res.status === 409) {
    return 'conflict'
  }
  if (res.status === 400) {
    throw new Error('Ungültiger Show-Code')
  }
  throw new Error('Show konnte nicht erstellt werden')
}

export async function listOpenShows(): Promise<string[]> {
  const res = await fetch('/api/shows', { credentials: 'include' })
  if (!res.ok) {
    throw new Error('Liste nicht ladbar')
  }
  const data = (await res.json()) as { shows?: string[] }
  return Array.isArray(data.shows) ? data.shows : []
}

export async function endShow(showId: string): Promise<boolean> {
  const res = await fetch(
    `/api/shows/${encodeURIComponent(showId)}`,
    { method: 'DELETE', credentials: 'include' },
  )
  if (res.status === 204) {
    return true
  }
  if (res.status === 404) {
    return false
  }
  if (res.status === 400) {
    throw new Error('Ungültiger Show-Code')
  }
  throw new Error('Show konnte nicht beendet werden')
}
