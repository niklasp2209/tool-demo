import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CandidateRow } from '../components/CandidateRow'
import { useAuth } from '../auth/AuthContext'
import { postSessionRole, deleteSessionRole } from '../sessionRoleApi'
import { clearSessionRole, getSessionRole } from '../sessionRole'
import { clearShowId, getShowId } from '../showSession'
import { endShow as requestEndShow } from '../showsApi'
import { TwitchChatPanel } from '../components/TwitchChatPanel'
import { readStoredVolume, useSuspenseMusic, writeStoredVolume } from '../hooks/useSuspenseMusic'
import { useShowWebSocket } from '../useShowWebSocket'

export default function AdminPage() {
  const { busy, logout, authError, clearAuthError } = useAuth()
  const navigate = useNavigate()
  const [endError, setEndError] = useState<string | null>(null)
  const [timerInputSec, setTimerInputSec] = useState(60)
  const [lockoutSec, setLockoutSec] = useState(5)
  const [musicVol, setMusicVol] = useState(() => readStoredVolume())
  const showId = getShowId()
  const { connected, state, wsError, sendCommand } = useShowWebSocket(
    Boolean(showId),
    showId,
  )

  useSuspenseMusic(Boolean(state?.timerRunning && !state?.showEnded), musicVol)

  useEffect(() => {
    if (!showId) {
      navigate('/dashboard', { replace: true })
    }
  }, [showId, navigate])

  useEffect(() => {
    const r = getSessionRole()
    if (r) {
      postSessionRole(r).catch(() => {})
    }
  }, [])

  async function goToDashboard() {
    setEndError(null)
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

  async function endShow() {
    setEndError(null)
    clearAuthError()
    if (!showId) {
      return
    }
    try {
      await requestEndShow(showId)
    } catch (e) {
      setEndError(
        e instanceof Error ? e.message : 'Show konnte nicht beendet werden.',
      )
      return
    }
    try {
      await deleteSessionRole()
    } catch {
      return
    }
    clearSessionRole()
    clearShowId()
    navigate('/dashboard', { replace: true })
  }

  const entries = state ? Object.entries(state.scores) : []
  const canResume =
    state &&
    state.timerSeconds != null &&
    state.timerSeconds > 0 &&
    !state.timerRunning

  const currentQ =
    state &&
    state.currentQuestionIndex >= 0 &&
    state.currentQuestionIndex < state.questions.length
      ? state.questions[state.currentQuestionIndex]
      : null

  function setVolume(v: number) {
    const n = Math.min(1, Math.max(0, v))
    setMusicVol(n)
    writeStoredVolume(n)
  }

  return (
    <div className="shell shell-wide shell-admin">
      <header className="header row">
        <div>
          <h1>Moderation</h1>
          <p className="muted">
            Live-State für Show <strong>{showId}</strong>
            {connected ? (
              <span className="live-pill"> verbunden</span>
            ) : (
              <span className="live-pill off"> nicht verbunden</span>
            )}
          </p>
        </div>
        <div className="header-actions">
          <button type="button" className="ghost" onClick={goToDashboard} disabled={busy}>
            Dashboard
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
      {endError ? <p className="error banner-error">{endError}</p> : null}
      {wsError ? <p className="error banner-error">{wsError}</p> : null}

      <div className="admin-layout">
        <div className="admin-layout__main">
      <section className="card show-panel danger-zone">
        <h2 className="panel-title">Show beenden</h2>
        <p className="muted">
          Beendet die Show für neue Beitritte. Mitspieler bleiben verbunden und
          sehen den Endstand. Zum Navigieren ohne Show-Ende reicht
          &quot;Dashboard&quot;.
        </p>
        <button
          type="button"
          className="ghost danger"
          disabled={busy}
          onClick={endShow}
        >
          Show schließen und zurück
        </button>
      </section>

      <section className="card show-panel candidates-card">
        <h2 className="panel-title">Kandidaten</h2>
        <p className="muted candidates-hint">
          Jeder Name ist ein eigener Punktestand. Kameras der Mitspieler werden
          hier später per Stream angezeigt (derzeit Platzhalter).
        </p>
        {entries.length === 0 ? (
          <p className="muted">Noch keine Spieler registriert.</p>
        ) : (
          <div className="candidates-list">
            {entries.map(([name, score]) => (
              <CandidateRow
                key={name}
                variant="admin"
                name={name}
                score={score}
                onDelta={(delta) =>
                  sendCommand({ action: 'addScore', player: name, delta })
                }
                onAwardQuestion={
                  currentQ
                    ? () =>
                        sendCommand({
                          action: 'awardQuestionPoints',
                          player: name,
                        })
                    : undefined
                }
              />
            ))}
            {state?.lastScoreChange ? (
              <div className="btn-row">
                <button
                  type="button"
                  className="ghost"
                  onClick={() => sendCommand({ action: 'undoLastScore' })}
                >
                  Letzte Punkteänderung rückgängig
                </button>
              </div>
            ) : null}
          </div>
        )}
      </section>

      <section className="card show-panel">
        <h2 className="panel-title">Fragen</h2>
        {!state ? (
          <p className="muted">—</p>
        ) : state.showEnded ? (
          <p className="muted">Show ist beendet.</p>
        ) : state.currentQuestionIndex >= 0 &&
          state.currentQuestionIndex < state.questions.length ? (
          <>
            <p className="muted question-points-hint">
              Gewinn bei richtiger Antwort:{' '}
              <strong>{state.questions[state.currentQuestionIndex]?.points ?? 0} Punkte</strong>{' '}
              (Button „Frage-Punkte“ beim Kandidaten)
            </p>
            <p className="question-block">{state.questions[state.currentQuestionIndex]?.text}</p>
            <p className="muted solution-block admin-solution-always">
              Lösung (nur Moderation):{' '}
              <strong>
                {state.questions[state.currentQuestionIndex]?.solution || '—'}
              </strong>
            </p>
            <div className="btn-row">
              {!state.solutionRevealed ? (
                <button
                  type="button"
                  className="primary narrow"
                  onClick={() => sendCommand({ action: 'revealSolution' })}
                >
                  Lösung aufdecken
                </button>
              ) : (
                <button
                  type="button"
                  className="primary narrow"
                  onClick={() => sendCommand({ action: 'nextQuestion' })}
                >
                  Nächste Frage
                </button>
              )}
            </div>
          </>
        ) : state.questions.length === 0 ? (
          <p className="muted">
            Keine Fragen im Katalog. Lege unter „Fragen-Kataloge“ einen an oder
            wähle einen bei der nächsten Show.
          </p>
        ) : (
          <p className="muted">
            Noch keine aktive Frage. Nutze „Erste Frage starten“, wenn du bereit
            bist.
          </p>
        )}
        {state &&
        !state.showEnded &&
        state.questions.length > 0 &&
        state.currentQuestionIndex < 0 ? (
          <div className="btn-row">
            <button
              type="button"
              className="primary"
              onClick={() => sendCommand({ action: 'nextQuestion' })}
            >
              Erste Frage starten
            </button>
          </div>
        ) : null}
      </section>

      <section className="card show-panel">
        <h2 className="panel-title">Buzzer</h2>
        <div className="btn-row">
          <button
            type="button"
            className="primary narrow"
            onClick={() => sendCommand({ action: 'setBuzzerOpen', open: true })}
          >
            Öffnen
          </button>
          <button
            type="button"
            className="ghost"
            onClick={() => sendCommand({ action: 'setBuzzerOpen', open: false })}
          >
            Schließen
          </button>
          <button
            type="button"
            className="ghost"
            onClick={() => sendCommand({ action: 'clearBuzzerWinner' })}
          >
            Gewinner löschen
          </button>
        </div>
        <label className="field inline-timer-field">
          <span>Falsche Antwort – Sperre (Sek.)</span>
          <input
            type="number"
            min={1}
            max={120}
            value={lockoutSec}
            onChange={(e) =>
              setLockoutSec(Math.min(120, Math.max(1, Number(e.target.value) || 5)))
            }
          />
        </label>
        <div className="btn-row">
          <button
            type="button"
            className="ghost"
            onClick={() =>
              sendCommand({ action: 'wrongAnswerLockout', seconds: lockoutSec })
            }
          >
            Buzzer kurz sperren
          </button>
        </div>
        {state?.buzzerWinner ? (
          <p className="muted buzzer-hint">
            Zuerst gedrückt: <strong>{state.buzzerWinner}</strong>
          </p>
        ) : null}
      </section>

      <section className="card show-panel">
        <h2 className="panel-title">Timer</h2>
        <label className="field inline-timer-field">
          <span>Sekunden</span>
          <input
            type="number"
            min={1}
            max={3600}
            value={timerInputSec}
            onChange={(e) =>
              setTimerInputSec(
                Math.min(3600, Math.max(1, Number(e.target.value) || 1)),
              )
            }
          />
        </label>
        <div className="btn-row">
          <button
            type="button"
            className="primary narrow"
            onClick={() =>
              sendCommand({
                action: 'setTimer',
                seconds: timerInputSec,
                running: true,
              })
            }
          >
            Timer starten
          </button>
          <button
            type="button"
            className="ghost"
            onClick={() => sendCommand({ action: 'stopTimer' })}
          >
            Stopp
          </button>
          <button
            type="button"
            className="ghost"
            disabled={!canResume}
            onClick={() => sendCommand({ action: 'resumeTimer' })}
          >
            Fortsetzen
          </button>
          <button
            type="button"
            className="ghost"
            onClick={() => sendCommand({ action: 'clearTimer' })}
          >
            Timer ausblenden
          </button>
        </div>
        {state ? (
          <p className="muted timer-readout">
            {state.timerSeconds != null
              ? `${state.timerSeconds} s${state.timerRunning ? ' (läuft)' : ' (pause)'}`
              : 'Kein Timer angezeigt'}
          </p>
        ) : null}
      </section>
        </div>

        <aside className="admin-layout__chat" aria-label="Twitch-Chat">
          <section className="card show-panel admin-chat-card">
            <h2 className="panel-title">PietSmiet-Chat</h2>
            <TwitchChatPanel />
          </section>
        </aside>
      </div>
    </div>
  )
}
