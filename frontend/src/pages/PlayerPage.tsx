import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { playBuzzClick } from '../buzzerSounds'
import { CandidateRow } from '../components/CandidateRow'
import { TimerRing } from '../components/TimerRing'
import { useBuzzerOpenSound } from '../hooks/useBuzzerOpenSound'
import { readStoredVolume, useSuspenseMusic, writeStoredVolume } from '../hooks/useSuspenseMusic'
import { useAuth } from '../auth/AuthContext'
import { getPlayerName } from '../playerProfile'
import { postSessionRole, deleteSessionRole } from '../sessionRoleApi'
import { clearSessionRole, getSessionRole } from '../sessionRole'
import { clearShowId, getShowId } from '../showSession'
import { useShowWebSocket } from '../useShowWebSocket'

export default function PlayerPage() {
  const { busy, logout, authError, clearAuthError } = useAuth()
  const navigate = useNavigate()
  const myName = getPlayerName()
  const showId = getShowId()
  const regSent = useRef(false)
  const [dupWarn, setDupWarn] = useState(false)
  const [musicVol, setMusicVol] = useState(() => readStoredVolume())
  const [nowMs, setNowMs] = useState(() => Date.now())

  useEffect(() => {
    const t = window.setInterval(() => setNowMs(Date.now()), 250)
    return () => window.clearInterval(t)
  }, [])

  const { connected, state, wsError, sendCommand } = useShowWebSocket(
    Boolean(showId),
    showId,
  )

  useBuzzerOpenSound(state?.buzzerOpen)
  useSuspenseMusic(Boolean(state?.timerRunning && !state?.showEnded), musicVol)

  useEffect(() => {
    if (!showId) {
      navigate('/dashboard', { replace: true })
    }
  }, [showId, navigate])

  useEffect(() => {
    if (showId && !myName) {
      navigate('/show/join', { replace: true })
    }
  }, [showId, myName, navigate])

  useEffect(() => {
    const r = getSessionRole()
    if (r) {
      postSessionRole(r).catch(() => {})
    }
  }, [])

  useEffect(() => {
    if (!connected || !myName) {
      return
    }
    if (regSent.current) {
      return
    }
    sendCommand({ action: 'registerPlayer', name: myName })
    regSent.current = true
  }, [connected, myName, sendCommand])

  useEffect(() => {
    if (
      state &&
      myName &&
      Object.prototype.hasOwnProperty.call(state.scores, myName)
    ) {
      setDupWarn(false)
    }
  }, [state, myName])

  useEffect(() => {
    if (!state || !myName || !regSent.current) {
      return
    }
    const t = window.setTimeout(() => {
      if (!Object.prototype.hasOwnProperty.call(state.scores, myName)) {
        setDupWarn(true)
      }
    }, 2500)
    return () => window.clearTimeout(t)
  }, [state, myName])

  async function goToDashboard() {
    clearAuthError()
    try {
      await deleteSessionRole()
    } catch {
      return
    }
    clearSessionRole()
    clearShowId()
    navigate('/dashboard', { replace: true })
  }

  const buzzerLocked =
    state != null && state.buzzerLockUntilMillis > 0 && state.buzzerLockUntilMillis > nowMs

  const canBuzz =
    state?.showEnded !== true &&
    state?.buzzerOpen === true &&
    state.buzzerWinner == null &&
    Boolean(myName) &&
    !buzzerLocked

  const entries = state ? Object.entries(state.scores) : []

  const onBuzz = useCallback(() => {
    if (!myName) {
      return
    }
    playBuzzClick()
    sendCommand({ action: 'buzz', label: myName })
  }, [myName, sendCommand])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'Space') {
        return
      }
      const el = e.target as HTMLElement
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable) {
        return
      }
      e.preventDefault()
      if (!canBuzz || busy) {
        return
      }
      onBuzz()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [canBuzz, busy, onBuzz])

  function setVolume(v: number) {
    const n = Math.min(1, Math.max(0, v))
    setMusicVol(n)
    writeStoredVolume(n)
  }

  const q =
    state &&
    state.currentQuestionIndex >= 0 &&
    state.currentQuestionIndex < state.questions.length
      ? state.questions[state.currentQuestionIndex]
      : null

  return (
    <div className="shell shell-wide shell-player">
      <header className="header row">
        <div>
          <h1>Mitspieler</h1>
          <p className="muted">
            <strong>{myName}</strong> · Show <strong>{showId}</strong> ·{' '}
            {connected ? (
              <span className="live-pill"> verbunden</span>
            ) : (
              <span className="live-pill off"> nicht verbunden</span>
            )}
          </p>
        </div>
        <div className="header-actions">
          <button type="button" className="ghost" onClick={goToDashboard} disabled={busy}>
            Zum Dashboard
          </button>
          <button type="button" className="ghost" onClick={() => logout()} disabled={busy}>
            Abmelden
          </button>
          <details className="music-dropdown">
            <summary className="music-dropdown-summary" title="Timer-Musik">
              Timer-Musik
            </summary>
            <div className="music-dropdown-panel">
              <label className="field music-dropdown-field">
                <span>Lautstärke ({Math.round(musicVol * 100)}%)</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(musicVol * 100)}
                  onChange={(e) => setVolume(Number(e.target.value) / 100)}
                />
              </label>
            </div>
          </details>
        </div>
      </header>
      {authError ? <p className="error banner-error">{authError}</p> : null}
      {wsError ? <p className="error banner-error">{wsError}</p> : null}
      {state?.showEnded ? (
        <p className="banner-soft">
          Diese Show wurde beendet. Du bleibst hier, bis du zum Dashboard gehst.
        </p>
      ) : null}
      {dupWarn ? (
        <p className="error banner-error">
          Dieser Name ist in der Show schon vergeben. Wechsle den Namen (neu
          beitreten).
        </p>
      ) : null}

      <section className="card show-panel">
        <h2 className="panel-title">Frage</h2>
        {!state || state.showEnded ? (
          <p className="muted">—</p>
        ) : state.currentQuestionIndex < 0 ? (
          <p className="muted">Es läuft noch keine Frage.</p>
        ) : q ? (
          <>
            <p className="question-block">{q.text}</p>
            {state.solutionRevealed ? (
              <p className="muted solution-block">
                Lösung: <strong>{q.solution || '—'}</strong>
              </p>
            ) : (
              <p className="muted">Die Lösung folgt, sobald der Moderator sie aufdeckt.</p>
            )}
          </>
        ) : (
          <p className="muted">—</p>
        )}
      </section>

      <div className="player-timer-block">
        <TimerRing state={state} />
        {state?.timerSeconds != null &&
        (state.timerTotalSeconds == null || state.timerTotalSeconds <= 0) ? (
          <p className="muted timer-fallback">
            Timer: {state.timerSeconds} s
            {state.timerRunning ? ' (läuft)' : ''}
          </p>
        ) : null}
      </div>

      <section className="card show-panel candidates-card">
        <h2 className="panel-title">Kandidaten</h2>
        {entries.length === 0 ? (
          <p className="muted">Noch keine Spieler registriert.</p>
        ) : (
          <div className="candidates-list">
            {entries.map(([name, score]) => (
              <CandidateRow
                key={name}
                variant="player"
                name={name}
                score={score}
                isSelf={name === myName}
              />
            ))}
          </div>
        )}
      </section>

      <section className="card show-panel buzzer-section">
        <h2 className="panel-title">Buzzer</h2>
        <p className="muted buzzer-status-line">
          {state?.showEnded
            ? 'Show beendet'
            : buzzerLocked
              ? 'Buzzer kurz gesperrt (falsche Antwort)'
              : state?.buzzerOpen
                ? 'Buzzer offen'
                : 'Buzzer geschlossen'}
          {state?.buzzerWinner ? (
            <>
              {' '}
              · zuerst: <strong>{state.buzzerWinner}</strong>
              {state.timerSeconds != null &&
              state.timerSeconds > 0 &&
              !state.timerRunning ? (
                <span> · Timer pausiert</span>
              ) : null}
            </>
          ) : null}
        </p>
        <button
          type="button"
          className="buzzer-big"
          disabled={!canBuzz || busy}
          onClick={onBuzz}
        >
          BUZZ
        </button>
        {!canBuzz && state?.buzzerOpen && !state?.showEnded && buzzerLocked ? (
          <p className="muted buzzer-hint">Warte, bis die Sperre endet.</p>
        ) : null}
        {!canBuzz && state?.buzzerOpen && !state?.showEnded && !buzzerLocked ? (
          <p className="muted buzzer-hint">Jemand war schneller.</p>
        ) : null}
      </section>
    </div>
  )
}
