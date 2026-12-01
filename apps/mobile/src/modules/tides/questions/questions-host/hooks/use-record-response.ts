import { useCallback, useEffect, useRef } from 'react'
import { type Models } from '@tides/models'
import { QUESTION_RESPONSE_VERSIONS } from '../../../../../core/constants/questions-versions'
import { recordQuestionsResponse } from '../../../../../core/services/outbox'
import type { QuestionsExit } from '../../questions.types'

// A refusal takes the same path as leaving and as backgrounding: no payload, so
// nothing is enqueued and nothing reaches the server. The `declined` row existed
// only to guarantee Tides would never ask again, and the offer recurs by design
// now, so it has no job left (spec §5.5, reversed 2026-09-01).
const payloadFor = (
  exit: QuestionsExit,
): Models.RecordQuestionResponseInput | null => {
  if (exit.reason !== 'kept' || exit.answers.length === 0) return null
  return { ...QUESTION_RESPONSE_VERSIONS, outcome: 'kept', answers: [...exit.answers] }
}

type UseRecordResponseArgs = {
  open: boolean
}

// The act writes; nothing else does. There is no effect here keyed on a query
// flag, no read that could turn into a write, and no path that reaches this
// function from anything but a press (spec §0.3, §18.6).
export const useRecordResponse = ({ open }: UseRecordResponseArgs) => {
  const recordedRef = useRef(false)

  useEffect(() => {
    if (open) recordedRef.current = false
  }, [open])

  return useCallback((exit: QuestionsExit) => {
    if (recordedRef.current) return
    // Every exit ends the flow, so the latch is claimed on all of them — a
    // refusal that writes nothing still spends the session, or a `keep` landing
    // behind it inside the exit beat would write the record just refused.
    recordedRef.current = true
    const payload = payloadFor(exit)
    if (payload === null) return
    recordQuestionsResponse(payload)
  }, [])
}
