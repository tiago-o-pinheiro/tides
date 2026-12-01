import { useCallback, useEffect, useRef, type Dispatch } from 'react'
import { type Models } from '@tides/models'
import { type ClaimAwareness } from './use-awareness-claim'
import { answerFromView, type AnswerAction, type AnswerState } from '../lib/answer-machine'

type UseClaimReconcileArgs = {
  impressionKey: string
  view: Models.AwarenessView
  state: AnswerState
  dispatch: Dispatch<AnswerAction>
  claim: ClaimAwareness
}

export const useClaimReconcile = ({
  impressionKey,
  view,
  state,
  dispatch,
  claim,
}: UseClaimReconcileArgs) => {
  const pendingClaims = useRef(0)

  const trackedClaim = useCallback<ClaimAwareness>(
    (key, verdict) => {
      pendingClaims.current += 1
      return claim(key, verdict).finally(() => {
        pendingClaims.current -= 1
      })
    },
    [claim],
  )

  const viewAnswer = answerFromView(view, impressionKey)
  useEffect(() => {
    if (pendingClaims.current > 0 || state.ack !== null || viewAnswer === null) return
    if (viewAnswer !== state.answer) dispatch({ type: 'settle', answer: viewAnswer })
  }, [viewAnswer, state.answer, state.ack, dispatch])

  return trackedClaim
}
