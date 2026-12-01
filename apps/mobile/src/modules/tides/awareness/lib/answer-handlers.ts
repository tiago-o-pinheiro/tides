export type AnswerHandlers = {
  answer: (verdict: 'confirm' | 'reject') => void
  undo: () => void
  takeBack: () => void
}
