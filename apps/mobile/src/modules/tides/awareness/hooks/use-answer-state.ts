import { useCallback, useReducer } from 'react'
import { type Models } from '@tides/models'
import { answerReducer, initialAnswerState } from '../lib/answer-machine'

export const useAnswerState = (impressionState: Models.AwarenessImpressionState) => {
  const [state, dispatch] = useReducer(answerReducer, impressionState, initialAnswerState)
  const endAck = useCallback(() => dispatch({ type: 'end-ack' }), [])

  return { state, dispatch, endAck } as const
}
