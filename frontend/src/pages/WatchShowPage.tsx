import { useParams } from 'react-router-dom'
import { TimerRing } from '../components/TimerRing'
import { useShowWatchWebSocket } from '../useShowWatchWebSocket'

export default function WatchShowPage() {
  const { showId: raw } = useParams<{ showId: string }>()
  const showId = raw ? decodeURIComponent(raw) : undefined
  const { connected, state, wsError } = useShowWatchWebSocket(showId)

  const q =
    state &&
    state.currentQuestionIndex >= 0 &&
    state.currentQuestionIndex < state.questions.length
      ? state.questions[state.currentQuestionIndex]
      : null

  const entries = state ? Object.entries(state.scores) : []

  return (
    <div className="shell shell-wide shell-watch">
      <header className="header">
        <h1>Zuschauer</h1>
        <p className="muted">
          Show <strong>{showId ?? '—'}</strong>
          {connected ? (
            <span className="live-pill"> live</span>
          ) : (
            <span className="live-pill off"> nicht verbunden</span>
          )}
        </p>
      </header>
      {wsError ? <p className="error banner-error">{wsError}</p> : null}
      {state?.showEnded ? (
        <p className="banner-soft">Diese Show ist beendet.</p>
      ) : null}

      <section className="card show-panel">
        <h2 className="panel-title">Frage</h2>
        {!state ? (
          <p className="muted">Warte auf Daten …</p>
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
              <p className="muted">Lösung folgt.</p>
            )}
          </>
        ) : (
          <p className="muted">—</p>
        )}
      </section>

      <div className="player-timer-block">
        <TimerRing state={state} />
      </div>

      <section className="card show-panel">
        <h2 className="panel-title">Punkte</h2>
        {entries.length === 0 ? (
          <p className="muted">Noch keine Spieler.</p>
        ) : (
          <ul className="watch-scores">
            {entries.map(([name, score]) => (
              <li key={name}>
                <span>{name}</span>
                <strong>{score}</strong>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
