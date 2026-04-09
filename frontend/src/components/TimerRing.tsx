import type { ShowStatePayload } from '../showTypes'

type Props = {
  state: ShowStatePayload | null
}

const R = 42
const C = 2 * Math.PI * R

export function TimerRing({ state }: Props) {
  if (!state) {
    return null
  }
  const sec = state.timerSeconds
  const total = state.timerTotalSeconds
  if (sec == null || total == null || total <= 0) {
    return null
  }

  const ratio = Math.min(1, Math.max(0, sec / total))
  const offset = C * (1 - ratio)

  return (
    <div className="timer-ring-wrap">
      <svg
        viewBox="0 0 100 100"
        className={
          state.timerRunning ? 'timer-ring-svg timer-ring--pulse' : 'timer-ring-svg'
        }
        aria-hidden
      >
        <circle className="timer-ring-bg" cx="50" cy="50" r={R} />
        <circle
          className="timer-ring-fg"
          cx="50"
          cy="50"
          r={R}
          strokeDasharray={C}
          strokeDashoffset={offset}
          transform="rotate(-90 50 50)"
        />
      </svg>
      <div className="timer-ring-center">
        <span className="timer-ring-num">{sec}</span>
        <span className="timer-ring-unit">Sek</span>
      </div>
    </div>
  )
}
