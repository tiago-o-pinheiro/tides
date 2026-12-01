import type { Models } from '@tides/models'
import type { QuestionSetResponse } from '@prisma/client'
import type { AnswerKindOnly, StorableQuestionAnswer } from '../types/questions.types'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const isStorableAnswer = (value: unknown): value is StorableQuestionAnswer => {
  if (!isRecord(value)) return false
  if (typeof value.itemId !== 'string') return false
  if (value.kind === 'passed') return true
  return value.kind === 'answered' && typeof value.optionId === 'string'
}

export const readStoredAnswers = (value: unknown): StorableQuestionAnswer[] =>
  Array.isArray(value) ? value.filter(isStorableAnswer) : []

// Projects each stored answer down to its `kind` before anything counts it, so
// the count physically cannot depend on which option a person chose.
export const readAnswerKinds = (value: unknown): AnswerKindOnly[] =>
  readStoredAnswers(value).map((answer) => ({ kind: answer.kind }))

export const countAnsweredItems = (answers: readonly AnswerKindOnly[]): number =>
  answers.filter((answer) => answer.kind === 'answered').length

// The half of the wire state that describes the held answers. The consent half
// is composed on top of it by questions-consent.adapter, so nothing that reads
// the answers can see the consent record and nothing that reads the consent
// record can see the answers.
export type HeldAnswersState = Pick<
  Models.QuestionsState,
  'holdsAnswers' | 'answeredItemCount' | 'respondedAt'
>

// Rows arrive newest first. Every field here reads the newest *kept* row and
// nothing else: `respondedAt` is the age of the answers being held, so a row
// carrying no answers — a legacy outcome a dev database may still hold — must
// leave the state exactly as it would be with no rows at all.
export const toHeldAnswersState = (
  rows: readonly QuestionSetResponse[],
): HeldAnswersState => {
  const kept = rows.find((row) => row.outcome === 'kept')
  return {
    holdsAnswers: kept !== undefined,
    answeredItemCount: kept ? countAnsweredItems(readAnswerKinds(kept.answers)) : 0,
    respondedAt: kept ? kept.createdAt.toISOString() : null,
  }
}
