import type { RefObject } from 'react'
import type { Text } from 'react-native'
import type { Models } from '@tides/models'
import type { TranslationKey } from '@tides/translations'

export type QuestionOptionDefinition = {
  id: string
  labelKey: TranslationKey
}

export type QuestionItemDefinition = {
  id: string
  promptKey: TranslationKey
  options: readonly QuestionOptionDefinition[]
}

export type QuestionsStage =
  | { kind: 'intro' }
  | { kind: 'item'; index: number }
  | { kind: 'closing' }

export type QuestionsExitReason =
  | 'left'
  | 'kept'
  | 'discarded'
  | 'backgrounded'

export type QuestionsExit = {
  reason: QuestionsExitReason
  answers: readonly Models.QuestionAnswer[]
}

export type QuestionsAnswerBuffer = Readonly<Record<string, Models.QuestionAnswer>>

export type QuestionsActions = {
  accept: () => void
  decline: () => void
  choose: (optionId: string) => void
  pass: () => void
  back: () => void
  keep: () => void
  discard: () => void
}

export type QuestionsIntroSurfaceProps = {
  headerRef: RefObject<Text | null>
  onAccept: () => void
  onDecline: () => void
  onLeave: () => void
}

export type QuestionsItemSurfaceProps = {
  item: QuestionItemDefinition
  selectedOptionId: string | null
  headerRef: RefObject<Text | null>
  answerDwellingRef: RefObject<boolean>
  onChoose: (optionId: string) => void
  onPass: () => void
  onBack: () => void
}

export type QuestionsClosingSurfaceProps = {
  onKeep: () => void
  onDiscard: () => void
}

export type QuestionsSurface =
  | { kind: 'intro'; props: QuestionsIntroSurfaceProps }
  | { kind: 'item'; props: QuestionsItemSurfaceProps }
  | { kind: 'closing'; props: QuestionsClosingSurfaceProps }
