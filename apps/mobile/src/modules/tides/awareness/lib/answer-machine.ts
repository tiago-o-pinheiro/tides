import { type Models } from '@tides/models'

export type Answer = 'none' | 'confirmed' | 'rejected'
export type AckKind = 'confirmed' | 'rejected'

export type AnswerState = {
  answer: Answer
  ack: AckKind | null
  before: Answer
}

export type AnswerAction =
  | { type: 'answer'; verdict: 'confirm' | 'reject' }
  | { type: 'undo' }
  | { type: 'take-back' }
  | { type: 'end-ack' }
  | { type: 'settle'; answer: Answer }
  | { type: 'restore'; state: AnswerState }

export const answerOfState = (state: Models.AwarenessImpressionState): Answer => {
  if (state === 'confirmed') return 'confirmed'
  return state === 'set-aside' ? 'rejected' : 'none'
}

export const initialAnswerState = (state: Models.AwarenessImpressionState): AnswerState => ({
  answer: answerOfState(state),
  ack: null,
  before: 'none',
})

export const answerReducer = (state: AnswerState, action: AnswerAction): AnswerState => {
  switch (action.type) {
    case 'answer': {
      const answer = action.verdict === 'confirm' ? 'confirmed' : 'rejected'
      return { answer, ack: answer, before: state.answer }
    }
    case 'undo':
      return { answer: state.before, ack: null, before: 'none' }
    case 'take-back':
      return { answer: 'none', ack: null, before: state.answer }
    case 'end-ack':
      return state.ack === null ? state : { ...state, ack: null }
    case 'settle':
      return state.answer === action.answer
        ? state
        : { answer: action.answer, ack: null, before: state.before }
    case 'restore':
      return action.state
  }
}

export const answerFromView = (
  view: Models.AwarenessView,
  key: string,
): Answer | null => {
  const live = view.impressions.find((impression) => impression.key === key)
  if (live !== undefined) return answerOfState(live.state)
  return view.setAside.some((impression) => impression.key === key) ? 'rejected' : null
}
