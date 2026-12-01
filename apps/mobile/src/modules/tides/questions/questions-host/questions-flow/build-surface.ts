import type { RefObject } from 'react'
import type { Text } from 'react-native'
import type {
  QuestionItemDefinition,
  QuestionsActions,
  QuestionsAnswerBuffer,
  QuestionsStage,
  QuestionsSurface,
} from '../../questions.types'

type BuildSurfaceArgs = {
  stage: QuestionsStage
  items: readonly QuestionItemDefinition[]
  answers: QuestionsAnswerBuffer
  headerRef: RefObject<Text | null>
  answerDwellingRef: RefObject<boolean>
  actions: QuestionsActions
}

export const buildSurface = ({
  stage,
  items,
  answers,
  headerRef,
  answerDwellingRef,
  actions,
}: BuildSurfaceArgs): QuestionsSurface | null => {
  if (stage.kind === 'intro') {
    return {
      kind: 'intro',
      props: {
        headerRef,
        onAccept: actions.accept,
        onDecline: actions.decline,
        onLeave: actions.back,
      },
    }
  }

  if (stage.kind === 'closing') {
    return {
      kind: 'closing',
      props: { onKeep: actions.keep, onDiscard: actions.discard },
    }
  }

  const item = items[stage.index]
  if (!item) return null
  const held = answers[item.id]

  return {
    kind: 'item',
    props: {
      item,
      selectedOptionId: held?.kind === 'answered' ? held.optionId : null,
      headerRef,
      answerDwellingRef,
      onChoose: actions.choose,
      onPass: actions.pass,
      onBack: actions.back,
    },
  }
}
