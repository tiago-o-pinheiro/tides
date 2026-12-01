export const QUESTION_SET_OUTCOMES = ['kept'] as const
export type QuestionSetOutcome = (typeof QUESTION_SET_OUTCOMES)[number]

export const QUESTION_ANSWER_KINDS = ['answered', 'passed'] as const
export type QuestionAnswerKind = (typeof QUESTION_ANSWER_KINDS)[number]

export type StorableQuestionAnswer =
  | { itemId: string; kind: 'answered'; optionId: string }
  | { itemId: string; kind: 'passed' }

// The one shape anything counting answers is allowed to see. It cannot reach an
// `optionId`, so no count derived through it can ever depend on which option a
// person chose — the structural half of §18.4.
export type AnswerKindOnly = { kind: string }
