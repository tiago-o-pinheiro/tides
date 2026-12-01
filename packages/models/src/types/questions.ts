import { Type, type Static } from '@sinclair/typebox'

// Every value the questions surface stores is a string identifier. An index is
// a number and a column of numbers is one pass away from a total, which is the
// single thing that must never exist here — it is what carries the health-app
// verdict, not a naming preference
// (.claude/design/phase-7-questionnaire-spec.md §4.3, §18.4, §18.5).
const ItemId = Type.String({ minLength: 1, maxLength: 64 })
const OptionId = Type.String({ minLength: 1, maxLength: 64 })

export const QuestionAnswerChosen = Type.Object({
  itemId: ItemId,
  kind: Type.Literal('answered'),
  optionId: OptionId,
})
export type QuestionAnswerChosen = Static<typeof QuestionAnswerChosen>

// A passed item is present and says so. Never a missing key, and never a null a
// later reader could treat as zero (§4.3). It carries no `optionId` field at
// all, so there is nothing for an imputation to fill in (§18.7).
export const QuestionAnswerPassed = Type.Object({
  itemId: ItemId,
  kind: Type.Literal('passed'),
})
export type QuestionAnswerPassed = Static<typeof QuestionAnswerPassed>

export const QuestionAnswer = Type.Union([QuestionAnswerChosen, QuestionAnswerPassed])
export type QuestionAnswer = Static<typeof QuestionAnswer>

// An abuse ceiling on the payload, well above any authored set. It is not a
// count of the items — the count is data and lives nowhere but the item array
// the flow reads (§4.2).
export const QUESTION_ANSWER_LIMIT = 32

export const RecordQuestionResponseInput = Type.Object({
  // The only outcome that is ever written. A decline enqueues nothing at all,
  // so there is no wire form for one to take (§5.5, reversed 2026-09-01).
  outcome: Type.Literal('kept'),
  itemSetVersion: Type.String({ minLength: 1, maxLength: 32 }),
  // Accepted on the wire and deliberately NOT trusted: the consent it names was
  // collected in onboarding, by a surface this payload has no part in, so a
  // client-supplied value here is evidence of nothing. The server writes the
  // version it holds on the user record instead. The field stays required
  // because narrowing a wire contract is never additive, and a client that
  // still sends it is not wrong — it is just not the source of truth.
  consentVersion: Type.String({ minLength: 1, maxLength: 32 }),
  answers: Type.Array(QuestionAnswer, { maxItems: QUESTION_ANSWER_LIMIT }),
})
export type RecordQuestionResponseInput = Static<typeof RecordQuestionResponseInput>

// The answers are never read back to the client — nothing renders them. The one
// number that crosses the wire is `answeredItemCount`, which the affect map's
// haze credit needs (§10.2) and which is content-blind by construction: it is
// derived from each answer's `kind` alone and never sees an `optionId`.
// The three positions a person can be in, and they are three different legal
// positions rather than two plus a default. `never-asked` is the absence of a
// record; `refused` is a recorded act; `granted` is a recorded act of the other
// kind. Nothing may collapse the first two, because only one of them is a
// decision the person made.
export const QuestionsConsentStanding = Type.Union([
  Type.Literal('never-asked'),
  Type.Literal('refused'),
  Type.Literal('granted'),
])
export type QuestionsConsentStanding = Static<typeof QuestionsConsentStanding>

// What the onboarding surface can record. `never-asked` is absent on purpose:
// it is a state to be read, never a decision to be sent.
export const QuestionsConsentDecision = Type.Union([
  Type.Literal('refused'),
  Type.Literal('granted'),
])
export type QuestionsConsentDecision = Static<typeof QuestionsConsentDecision>

export const RecordQuestionsConsentInput = Type.Object({
  decision: QuestionsConsentDecision,
  // Which wording the person read, sent by the surface that rendered it. Trusted
  // here and nowhere else: this is the one payload accompanying the consent act
  // itself, so the client is the only party that knows what was on screen.
  consentVersion: Type.String({ minLength: 1, maxLength: 32 }),
})
export type RecordQuestionsConsentInput = Static<typeof RecordQuestionsConsentInput>

export const QuestionsState = Type.Object({
  holdsAnswers: Type.Boolean(),
  answeredItemCount: Type.Integer({ minimum: 0 }),
  // The age of the answers being held, never the age of the last interaction of
  // any kind: staleness is derived from it, so a row that holds nothing must not
  // make an absent set look answered (§2.3).
  respondedAt: Type.Union([Type.String({ format: 'date-time' }), Type.Null()]),
  // The consent standing, so the client gates on a server fact rather than on a
  // local flag. It is reported beside the held set and never instead of it: a
  // client that reads only `holdsAnswers` is unchanged by these three fields.
  consentStanding: QuestionsConsentStanding,
  consentDecidedAt: Type.Union([Type.String({ format: 'date-time' }), Type.Null()]),
  consentVersion: Type.Union([Type.String(), Type.Null()]),
})
export type QuestionsState = Static<typeof QuestionsState>

type NumericKeyOf<T> = { [K in keyof T]-?: T[K] extends number ? K : never }[keyof T]

export type CarriesNoNumericField<T> = [NumericKeyOf<T>] extends [never] ? true : false

type Holds<T extends true> = T

// Compile-time form of §18.4. Adding any numeric field to an answer-bearing
// shape — a total, an ordinal, a level, a band — stops these three aliases from
// resolving and fails `tsc`. It reaches top-level properties only; the runtime
// schema walk in questions.spec.ts covers what this cannot.
export type ChosenAnswerCarriesNoNumericField = Holds<
  CarriesNoNumericField<QuestionAnswerChosen>
>
export type PassedAnswerCarriesNoNumericField = Holds<
  CarriesNoNumericField<QuestionAnswerPassed>
>
export type RecordedResponseCarriesNoNumericField = Holds<
  CarriesNoNumericField<RecordQuestionResponseInput>
>
