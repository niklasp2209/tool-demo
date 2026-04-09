import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { postSessionRole } from '../sessionRoleApi'
import { setSessionRole } from '../sessionRole'
import { setShowId } from '../showSession'
import { listOpenShows } from '../showsApi'

export default function ShowResumePage() {
  const navigate = useNavigate()
  const [shows, setShows] = useState<string[]>([])
  const [selected, setSelected] = useState('')
  const [listError, setListError] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [loadingList, setLoadingList] = useState(true)

  const load = useCallback(async () => {
    setListError(null)
    setLoadingList(true)
    try {
      const list = await listOpenShows()
      setShows(list)
      setSelected((prev) => {
        if (prev && list.includes(prev)) {
          return prev
        }
        return list[0] ?? ''
      })
    } catch {
      setListError('Shows konnten nicht geladen werden.')
      setShows([])
      setSelected('')
    } finally {
      setLoadingList(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function resumeModeration() {
    if (!selected) {
      return
    }
    setError(null)
    setPending(true)
    try {
      setShowId(selected)
      await postSessionRole('admin')
      setSessionRole('admin')
      navigate('/admin', { replace: true })
    } catch {
      setError('Moderation konnte nicht gestartet werden.')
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
        <h1>Moderation fortsetzen</h1>
        <p className="muted">
          Wähle eine laufende Show, die bereits erstellt wurde, und springe wieder
          ins Bedienpanel.
        </p>
      </header>
      <section className="card">
        <div className="field">
          <span>Offene Show</span>
          {loadingList ? (
            <p className="muted">Lade Liste…</p>
          ) : shows.length === 0 ? (
            <p className="muted">
              Keine offene Show. Erstelle zuerst eine Spielshow oder warte, bis
              eine existiert.
            </p>
          ) : (
            <select
              className="select-show"
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
              disabled={pending}
            >
              {shows.map((id) => (
                <option key={id} value={id}>
                  {id}
                </option>
              ))}
            </select>
          )}
        </div>
        {listError ? <p className="error">{listError}</p> : null}
        <div className="btn-row join-actions">
          <button
            type="button"
            className="ghost"
            disabled={loadingList || pending}
            onClick={() => load()}
          >
            Liste aktualisieren
          </button>
        </div>
        {error ? <p className="error">{error}</p> : null}
        <button
          type="button"
          className="primary"
          disabled={pending || !selected || shows.length === 0}
          onClick={resumeModeration}
        >
          Zur Moderation
        </button>
      </section>
    </div>
  )
}
