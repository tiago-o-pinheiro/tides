import { useCallback, useRef, type Dispatch } from 'react'
import { AccessibilityInfo } from 'react-native'
import { type Models } from '@tides/models'
import { useTranslate } from '../../../language'
import {
  answerFromView,
  type Answer,
  type AnswerAction,
  type AnswerState,
} from '../lib/answer-machine'
import type { ClaimAwareness } from './use-awareness-claim'

type UseAnswerClaimsArgs = {
  impressionKey: string
  claim: ClaimAwareness
  state: AnswerState
  dispatch: Dispatch<AnswerAction>
}

const VERDICT_RESTORING = {
  confirmed: 'confirm',
  rejected: 'reject',
  none: 'undo',
} as const satisfies Record<Answer, Models.AwarenessClaimInput['verdict']>

export const useAnswerClaims = ({ impressionKey, claim, state, dispatch }: UseAnswerClaimsArgs) => {
  const t = useTranslate()
  const stateRef = useRef<AnswerState>(state)
  stateRef.current = state

  const send = useCallback(
    (verdict: Models.AwarenessClaimInput['verdict']) => {
      const previous = stateRef.current
      void claim(impressionKey, verdict).then((outcome) => {
        if (outcome.kind === 'failed') {
          dispatch({ type: 'restore', state: previous })
          return
        }
        if (!outcome.drained) return
        const answer = answerFromView(outcome.view, impressionKey)
        if (answer !== null) dispatch({ type: 'settle', answer })
      })
    },
    [claim, impressionKey, dispatch],
  )

  const answer = useCallback(
    (verdict: 'confirm' | 'reject') => {
      dispatch({ type: 'answer', verdict })
      send(verdict)
    },
    [send, dispatch],
  )

  const undo = useCallback(() => {
    const { before } = stateRef.current
    dispatch({ type: 'undo' })
    AccessibilityInfo.announceForAccessibility(t('awareness.ack.undone'))
    send(VERDICT_RESTORING[before])
  }, [send, t, dispatch])

  const takeBack = useCallback(() => {
    dispatch({ type: 'take-back' })
    send('undo')
  }, [send, dispatch])

  return { answer, undo, takeBack } as const
}
