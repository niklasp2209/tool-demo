import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { listCatalogs, type CatalogSummary } from '../catalogsApi'
import { postSessionRole } from '../sessionRoleApi'
import { setSessionRole } from '../sessionRole'
import { normalizeShowId, setShowId } from '../showSession'
import { createShow } from '../showsApi'

export default function ShowCreatePage() {
  const navigate = useNavigate()
  const [code, setCode] = useState('')
  const [catalogId, setCatalogId] = useState('')
  const [catalogs, setCatalogs] = useState<CatalogSummary[]>([])
  const [listError, setListError] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  useEffect(() => {
    listCatalogs()
      .then(setCatalogs)
      .catch((e) =>
        setListError(e instanceof Error ? e.message : 'Kataloge nicht ladbar'),
      )
  }, [])

  async function startModeration() {
    setError(null)
    setPending(true)
    try {
      const id = normalizeShowId(code)
      const cat = catalogId.trim() || null
      const result = await createShow(id, cat)
      if (result === 'conflict') {
        setError('Diese Show-ID ist bereits vergeben. Wähle eine andere.')
        return
      }
      setShowId(id)
      await postSessionRole('admin')
      setSessionRole('admin')
      navigate('/admin', { replace: true })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Show konnte nicht erstellt werden.')
    } finally {
      setPending(false)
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
        <h1>Spielshow erstellen</h1>
        <p className="muted">
          Die Show wird auf dem Server angelegt. Mitspieler sehen sie erst in der
          Liste, wenn sie hier erstellt wurde.
        </p>
      </header>
      <section className="card">
        <label className="field">
          <span>Show-ID</span>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="z. B. runde-1 oder pietsmiet-2026"
            disabled={pending}
            autoComplete="off"
          />
        </label>
        <p className="muted hint">
          1–48 Zeichen: Buchstaben, Ziffern, Unterstrich und Bindestrich.
        </p>
        <label className="field">
          <span>Fragen-Katalog</span>
          <select
            value={catalogId}
            onChange={(e) => setCatalogId(e.target.value)}
            disabled={pending}
          >
            <option value="">Kein Katalog (Fragen später ohne Liste)</option>
            {catalogs.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.questionCount} Fragen)
              </option>
            ))}
          </select>
        </label>
        {listError ? <p className="muted hint">{listError}</p> : null}
        {error ? <p className="error">{error}</p> : null}
        <button
          type="button"
          className="primary"
          disabled={pending || !code.trim()}
          onClick={() => void startModeration()}
        >
          Show anlegen & zur Moderation
        </button>
      </section>
    </div>
  )
}
