export type QuestionItem = {
  id: string
  text: string
  solution: string
  points: number
}

export type LastScoreChange = {
  player: string
  previousTotal: number
}

export type ShowStatePayload = {
  showId: string
  scores: Record<string, number>
  buzzerOpen: boolean
  timerSeconds: number | null
  timerTotalSeconds: number | null
  timerRunning: boolean
  buzzerWinner: string | null
  showEnded: boolean
  questions: QuestionItem[]
  currentQuestionIndex: number
  solutionRevealed: boolean
  buzzerLockUntilMillis: number
  lastBuzzAtMillis: number
  lastBuzzLabel: string
  lastScoreChange: LastScoreChange | null
}
