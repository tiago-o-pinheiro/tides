import { useCallback, useMemo, useState } from 'react'
import type { Models } from '@tides/models'
import type {
  QuestionItemDefinition,
  QuestionsAnswerBuffer,
  QuestionsExit,
  QuestionsStage,
} from '../../../questions.types'

const INTRO: QuestionsStage = { kind: 'intro' }
const CLOSING: QuestionsStage = { kind: 'closing' }

type UseQuestionStagesArgs = {
  items: readonly QuestionItemDefinition[]
  showIntro: boolean
  onConsent: (decision: Models.QuestionsConsentDecision) => void
  onExit: (exit: QuestionsExit) => void
}

const firstStage = (
  items: readonly QuestionItemDefinition[],
  showIntro: boolean,
): QuestionsStage => {
  if (showIntro) return INTRO
  return items.length > 0 ? { kind: 'item', index: 0 } : CLOSING
}

export const useQuestionStages = ({
  items,
  showIntro,
  onConsent,
  onExit,
}: UseQuestionStagesArgs) => {
  // The opening surface is chosen once, when the flow mounts. Re-deriving it
  // mid-flow would move the floor under a user who is already answering.
  const [stage, setStage] = useState<QuestionsStage>(() =>
    firstStage(items, showIntro),
  )
  const [answers, setAnswers] = useState<QuestionsAnswerBuffer>({})

  const answerList = useMemo(
    () =>
      items.flatMap((item) => {
        const held = answers[item.id]
        return held ? [held] : []
      }),
    [items, answers],
  )

  const record = useCallback((answer: Models.QuestionAnswer) => {
    setAnswers((held) => ({ ...held, [answer.itemId]: answer }))
  }, [])

  const advanceFrom = useCallback(
    (index: number) => {
      setStage(index + 1 < items.length ? { kind: 'item', index: index + 1 } : CLOSING)
    },
    [items.length],
  )

  // The consent is the press that opens the first question, so it is recorded
  // on the way through rather than at the end: a person who grants and then
  // leaves without answering has still granted, and the record has to say so.
  const accept = useCallback(() => {
    onConsent('granted')
    setStage(items.length > 0 ? { kind: 'item', index: 0 } : CLOSING)
  }, [onConsent, items.length])

  // A refusal is recorded and then leaves with nothing. It carries no answers,
  // so no response is enqueued and no farewell is shown; the record is what
  // stops the offer from returning.
  const decline = useCallback(() => {
    onConsent('refused')
    onExit({ reason: 'left', answers: [] })
  }, [onConsent, onExit])

  const choose = useCallback(
    (optionId: string) => {
      if (stage.kind !== 'item') return
      const item = items[stage.index]
      if (!item) return
      record({ itemId: item.id, kind: 'answered', optionId })
      advanceFrom(stage.index)
    },
    [stage, items, record, advanceFrom],
  )

  const pass = useCallback(() => {
    if (stage.kind !== 'item') return
    const item = items[stage.index]
    if (!item) return
    record({ itemId: item.id, kind: 'passed' })
    advanceFrom(stage.index)
  }, [stage, items, record, advanceFrom])

  // The closing surface carries no back control, but Android's hardware back is
  // the OS's affordance and blocking it would trap the user — there it reads as
  // *do not keep* (spec §8.3), which is why one entry point covers every stage.
  const back = useCallback(() => {
    if (stage.kind === 'closing') {
      onExit({ reason: 'discarded', answers: answerList })
      return
    }
    // Back from the first item leaves the flow outright when the intro was not
    // shown: there is no surface behind it to return to.
    if (stage.kind === 'item') {
      if (stage.index > 0) {
        setStage({ kind: 'item', index: stage.index - 1 })
        return
      }
      if (showIntro) {
        setStage(INTRO)
        return
      }
      onExit({ reason: 'left', answers: answerList })
      return
    }
    onExit({ reason: 'left', answers: answerList })
  }, [stage, answerList, showIntro, onExit])

  const keep = useCallback(() => {
    onExit({ reason: 'kept', answers: answerList })
  }, [answerList, onExit])

  const discard = useCallback(() => {
    onExit({ reason: 'discarded', answers: answerList })
  }, [answerList, onExit])

  const actions = useMemo(
    () => ({ accept, decline, choose, pass, back, keep, discard }),
    [accept, decline, choose, pass, back, keep, discard],
  )

  return { stage, answers, actions }
}
