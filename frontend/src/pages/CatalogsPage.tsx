import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  createCatalog,
  deleteCatalog,
  listCatalogs,
  type CatalogSummary,
} from '../catalogsApi'

export default function CatalogsPage() {
  const [items, setItems] = useState<CatalogSummary[]>([])
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)

  async function refresh() {
    setLoadError(null)
    try {
      setItems(await listCatalogs())
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : 'Liste nicht ladbar')
    }
  }

  useEffect(() => {
    void refresh()
  }, [])

  async function onCreate() {
    setError(null)
    setPending(true)
    try {
      await createCatalog(name.trim())
      setName('')
      await refresh()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Anlegen fehlgeschlagen')
    } finally {
      setPending(false)
    }
  }

  async function onDelete(id: string) {
    if (!window.confirm('Katalog wirklich löschen?')) {
      return
    }
    setError(null)
    try {
      await deleteCatalog(id)
      await refresh()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Löschen fehlgeschlagen')
    }
  }

  return (
    <div className="shell shell-wide">
      <p className="back-row">
        <Link className="back-link" to="/dashboard">
          ← Dashboard
        </Link>
      </p>
      <header className="header">
        <h1>Fragen-Kataloge</h1>
        <p className="muted">
          Lege Kataloge an und füge Fragen mit Lösung hinzu. Beim Erstellen einer
          Show kannst du einen Katalog auswählen.
        </p>
      </header>

      {loadError ? <p className="error banner-error">{loadError}</p> : null}
      {error ? <p className="error banner-error">{error}</p> : null}

      <section className="card">
        <h2 className="panel-title">Neuer Katalog</h2>
        <label className="field">
          <span>Name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="z. B. Allgemeinwissen"
            disabled={pending}
            autoComplete="off"
          />
        </label>
        <button
          type="button"
          className="primary"
          disabled={pending || !name.trim()}
          onClick={() => void onCreate()}
        >
          Katalog anlegen
        </button>
      </section>

      <section className="card">
        <h2 className="panel-title">Deine Kataloge</h2>
        {items.length === 0 ? (
          <p className="muted">Noch keine Kataloge.</p>
        ) : (
          <ul className="catalog-list">
            {items.map((c) => (
              <li key={c.id} className="catalog-row">
                <div>
                  <Link to={`/catalogs/${encodeURIComponent(c.id)}`}>{c.name}</Link>
                  <span className="muted catalog-meta">
                    {' '}
                    · {c.questionCount} Frage{c.questionCount === 1 ? '' : 'n'}
                  </span>
                </div>
                <button
                  type="button"
                  className="ghost danger small"
                  onClick={() => void onDelete(c.id)}
                >
                  Löschen
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
