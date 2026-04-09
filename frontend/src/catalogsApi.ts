import type { QuestionItem } from './showTypes'

export type CatalogSummary = {
  id: string
  name: string
  questionCount: number
}

export type CatalogDetail = {
  id: string
  name: string
  questions: QuestionItem[]
}

export async function listCatalogs(): Promise<CatalogSummary[]> {
  const res = await fetch('/api/catalogs', { credentials: 'include' })
  if (!res.ok) {
    throw new Error('Kataloge nicht ladbar')
  }
  const data = (await res.json()) as { catalogs?: CatalogSummary[] }
  return Array.isArray(data.catalogs) ? data.catalogs : []
}

export async function createCatalog(name: string): Promise<string> {
  const res = await fetch('/api/catalogs', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  })
  if (res.status === 201) {
    const data = (await res.json()) as { id?: string }
    if (data.id) {
      return data.id
    }
  }
  if (res.status === 400) {
    throw new Error('Ungültiger Name')
  }
  throw new Error('Katalog konnte nicht angelegt werden')
}

export async function getCatalog(id: string): Promise<CatalogDetail | null> {
  const res = await fetch(`/api/catalogs/${encodeURIComponent(id)}`, {
    credentials: 'include',
  })
  if (res.status === 404) {
    return null
  }
  if (!res.ok) {
    throw new Error('Katalog nicht ladbar')
  }
  return (await res.json()) as CatalogDetail
}

export async function addCatalogQuestion(
  catalogId: string,
  text: string,
  solution: string,
  points?: number,
): Promise<void> {
  const res = await fetch(`/api/catalogs/${encodeURIComponent(catalogId)}/questions`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, solution, points: points ?? null }),
  })
  if (res.status === 201) {
    return
  }
  if (res.status === 400) {
    throw new Error('Ungültige Frage')
  }
  if (res.status === 404) {
    throw new Error('Katalog nicht gefunden')
  }
  throw new Error('Frage konnte nicht gespeichert werden')
}

export async function updateCatalogQuestion(
  catalogId: string,
  questionId: string,
  text: string,
  solution: string,
  points: number,
): Promise<void> {
  const res = await fetch(
    `/api/catalogs/${encodeURIComponent(catalogId)}/questions/${encodeURIComponent(questionId)}`,
    {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, solution, points }),
    },
  )
  if (res.status === 204) {
    return
  }
  if (res.status === 400) {
    throw new Error('Ungültige Daten')
  }
  if (res.status === 404) {
    throw new Error('Frage nicht gefunden')
  }
  throw new Error('Speichern fehlgeschlagen')
}

export async function deleteCatalogQuestion(
  catalogId: string,
  questionId: string,
): Promise<void> {
  const res = await fetch(
    `/api/catalogs/${encodeURIComponent(catalogId)}/questions/${encodeURIComponent(questionId)}`,
    { method: 'DELETE', credentials: 'include' },
  )
  if (res.status === 204) {
    return
  }
  if (res.status === 404) {
    throw new Error('Nicht gefunden')
  }
  throw new Error('Löschen fehlgeschlagen')
}

export async function reorderCatalogQuestions(
  catalogId: string,
  orderedIds: string[],
): Promise<void> {
  const res = await fetch(
    `/api/catalogs/${encodeURIComponent(catalogId)}/questions/reorder`,
    {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderedIds }),
    },
  )
  if (res.status === 204) {
    return
  }
  if (res.status === 400) {
    throw new Error('Ungültige Reihenfolge')
  }
  if (res.status === 404) {
    throw new Error('Katalog nicht gefunden')
  }
  throw new Error('Reihenfolge nicht speicherbar')
}

export async function deleteCatalog(id: string): Promise<boolean> {
  const res = await fetch(`/api/catalogs/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'include',
  })
  if (res.status === 204) {
    return true
  }
  if (res.status === 404) {
    return false
  }
  throw new Error('Katalog konnte nicht gelöscht werden')
}
