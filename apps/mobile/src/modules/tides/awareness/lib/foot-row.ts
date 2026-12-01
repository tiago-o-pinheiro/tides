import { type AnswerState } from './answer-machine'

export type ImpressionVariant = 'echoes' | 'page'

export type FootRow =
  | 'choices'
  | 'ack-confirmed'
  | 'ack-rejected'
  | 'answered-confirmed'
  | 'answered-rejected'
  | 'empty'

export const footRowFor = (variant: ImpressionVariant, state: AnswerState): FootRow => {
  if (state.ack === 'confirmed') return 'ack-confirmed'
  if (state.ack === 'rejected') return 'ack-rejected'
  if (state.answer === 'none') return 'choices'
  if (variant === 'echoes') return 'empty'
  return state.answer === 'confirmed' ? 'answered-confirmed' : 'answered-rejected'
}
