import type { Models } from '@tides/models'
import type { HeldAnswersState } from './stored-answers.adapter'

export type QuestionsConsentColumns = {
  questionsConsentAt: Date | null
  questionsConsentVersion: string | null
  questionsConsentDecision: string | null
}

export type QuestionsConsentRecord = {
  standing: Models.QuestionsConsentStanding
  decidedAt: string | null
  version: string | null
}

export const NEVER_ASKED: QuestionsConsentRecord = {
  standing: 'never-asked',
  decidedAt: null,
  version: null,
}

const isDecision = (value: string | null): value is Models.QuestionsConsentDecision =>
  value === 'granted' || value === 'refused'

// The three columns are written together or not at all, so a row missing any one
// of them is read as never-asked rather than repaired. Guessing at a partial
// record would manufacture a consent nobody gave, and the safe direction of a
// wrong guess here is always "ask again".
export const readConsentRecord = (
  columns: QuestionsConsentColumns | null,
): QuestionsConsentRecord => {
  if (columns === null) return NEVER_ASKED
  const { questionsConsentAt, questionsConsentVersion, questionsConsentDecision } = columns
  if (questionsConsentAt === null) return NEVER_ASKED
  if (questionsConsentVersion === null) return NEVER_ASKED
  if (!isDecision(questionsConsentDecision)) return NEVER_ASKED
  return {
    standing: questionsConsentDecision,
    decidedAt: questionsConsentAt.toISOString(),
    version: questionsConsentVersion,
  }
}

export const toQuestionsState = (
  held: HeldAnswersState,
  consent: QuestionsConsentRecord,
): Models.QuestionsState => ({
  ...held,
  consentStanding: consent.standing,
  consentDecidedAt: consent.decidedAt,
  consentVersion: consent.version,
})
