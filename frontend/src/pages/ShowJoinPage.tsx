import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { setPlayerName } from '../playerProfile'
import { postSessionRole } from '../sessionRoleApi'
import { setSessionRole } from '../sessionRole'
import { setShowId } from '../showSession'
import { listOpenShows } from '../showsApi'

export default function ShowJoinPage() {
  const navigate = useNavigate()
  const [shows, setShows] = useState<string[]>([])
  const [selected, setSelected] = useState('')
  const [playerName, setPlayerNameInput] = useState('')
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
      setListError('Offene Shows konnten nicht geladen werden.')
      setShows([])
      setSelected('')
    } finally {
      setLoadingList(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function joinAsPlayer() {
    if (!selected) {
      return
    }
    const name = playerName.trim()
    if (name.length < 1 || name.length > 48) {
      setError('Bitte einen Namen mit 1–48 Zeichen eingeben.')
      return
    }
    setError(null)
    setPending(true)
    try {
      setPlayerName(name)
      setShowId(selected)
      await postSessionRole('player')
      setSessionRole('player')
      navigate('/play', { replace: true })
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'Beitritt konnte nicht vorbereitet werden.',
      )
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
        <h1>Spielshow beitreten</h1>
        <p className="muted">
          Dein Name zählt als eigener Punktestand. Nur Shows aus der Liste sind
          verfügbar.
        </p>
      </header>
      <section className="card">
        <label className="field">
          <span>Dein Name (Kandidat)</span>
          <input
            value={playerName}
            onChange={(e) => setPlayerNameInput(e.target.value)}
            placeholder="z. B. Sep oder Peter"
            disabled={pending}
            autoComplete="off"
          />
        </label>
        <div className="field">
          <span>Offene Show</span>
          {loadingList ? (
            <p className="muted">Lade Liste…</p>
          ) : shows.length === 0 ? (
            <p className="muted">
              Keine offene Spielshow. Bitte warten, bis die Moderation eine Show
              erstellt hat, dann Liste aktualisieren.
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
          disabled={
            pending || !selected || shows.length === 0 || !playerName.trim()
          }
          onClick={joinAsPlayer}
        >
          Beitreten
        </button>
      </section>
    </div>
  )
}
