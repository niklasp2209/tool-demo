import { LocalCameraSlot } from './LocalCameraSlot'

type Props = {
  name: string
  score: number
  variant: 'player' | 'admin'
  isSelf?: boolean
  onDelta?: (delta: number) => void
  onAwardQuestion?: () => void
}

export function CandidateRow({
  name,
  score,
  variant,
  isSelf,
  onDelta,
  onAwardQuestion,
}: Props) {
  return (
    <div
      className={
        variant === 'admin'
          ? 'candidate-row candidate-row--admin'
          : 'candidate-row'
      }
    >
      <div className="candidate-cam">
        {variant === 'player' && isSelf ? (
          <LocalCameraSlot />
        ) : (
          <img
            src="/avatar-placeholder.svg"
            alt=""
            className="webcam-placeholder"
          />
        )}
      </div>
      <div className="candidate-meta">
        <span className="candidate-name">{name}</span>
        {variant === 'admin' && onDelta ? (
          <div className="candidate-admin-pts">
            <div className="candidate-pt-row">
              <button type="button" className="ghost small" onClick={() => onDelta(-5)}>
                −5
              </button>
              <button type="button" className="ghost small" onClick={() => onDelta(-1)}>
                −1
              </button>
              <span className="candidate-score">{score}</span>
              <button type="button" className="ghost small" onClick={() => onDelta(1)}>
                +1
              </button>
              <button type="button" className="ghost small" onClick={() => onDelta(5)}>
                +5
              </button>
            </div>
            {onAwardQuestion ? (
              <button
                type="button"
                className="ghost small award-q-btn"
                onClick={onAwardQuestion}
              >
                Frage-Punkte
              </button>
            ) : null}
          </div>
        ) : (
          <span className="candidate-score">{score}</span>
        )}
      </div>
    </div>
  )
}
