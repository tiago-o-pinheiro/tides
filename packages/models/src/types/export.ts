import { Type, type Static } from '@sinclair/typebox'
import { MoonPhaseSnapshot, SunLightBucket, WeatherSnapshot } from './mood-entry'
import { QuestionAnswer, QuestionsConsentStanding, type CarriesNoNumericField } from './questions'
import { AwarenessConsentStanding } from './awareness'
import { User } from './user'

export const ExportEntry = Type.Object({
  id: Type.String(),
  intensity: Type.Union([Type.Integer({ minimum: 1, maximum: 5 }), Type.Null()]),
  descriptor: Type.Union([Type.String(), Type.Null()]),
  reflection: Type.String(),
  capturedAt: Type.String({ format: 'date-time' }),
  moonPhase: Type.Union([MoonPhaseSnapshot, Type.Null()]),
  weather: Type.Union([WeatherSnapshot, Type.Null()]),
  astroSnapshot: Type.Optional(
    Type.Union([Type.Object({}, { additionalProperties: true }), Type.Null()]),
  ),
  safetyFlag: Type.Boolean(),
  createdAt: Type.String({ format: 'date-time' }),
  updatedAt: Type.String({ format: 'date-time' }),
  lightBucket: Type.Optional(Type.Union([SunLightBucket, Type.Null()])),
  placeLabel: Type.Optional(Type.Union([Type.String(), Type.Null()])),
  placeLat: Type.Optional(Type.Union([Type.Number(), Type.Null()])),
  placeLng: Type.Optional(Type.Union([Type.Number(), Type.Null()])),
})
export type ExportEntry = Static<typeof ExportEntry>

export const ExportDream = Type.Object({
  safetyFlag: Type.Optional(Type.Union([Type.Boolean(), Type.Null()])),
  screenedAt: Type.Optional(Type.Union([Type.String({ format: 'date-time' }), Type.Null()])),
  memoryPromptVersion: Type.Optional(Type.Union([Type.String(), Type.Null()])),
  id: Type.String(),
  localDayKey: Type.String({ format: 'date' }),
  capturedAt: Type.String({ format: 'date-time' }),
  moodSlot: Type.Integer({ minimum: 0, maximum: 4 }),
  descriptor: Type.String(),
  text: Type.String(),
  createdAt: Type.String({ format: 'date-time' }),
  updatedAt: Type.String({ format: 'date-time' }),
})
export type ExportDream = Static<typeof ExportDream>

export const ExportEssayState = Type.Object({
  essayId: Type.String(),
  pinnedAt: Type.Union([Type.String({ format: 'date-time' }), Type.Null()]),
  dismissedAt: Type.Union([Type.String({ format: 'date-time' }), Type.Null()]),
  releasedAt: Type.Union([Type.String({ format: 'date-time' }), Type.Null()]),
})
export type ExportEssayState = Static<typeof ExportEssayState>

// Export the stored row rather than the current insight-card projection. The
// stored cadence and locale also cover older Android natal and horoscope text.
export const ExportInsight = Type.Object({
  id: Type.String(),
  moodEntryId: Type.Union([Type.String(), Type.Null()]),
  cadence: Type.String(),
  source: Type.String(),
  locale: Type.String(),
  title: Type.String(),
  body: Type.String(),
  contextJson: Type.Unknown(),
  readingJson: Type.Optional(Type.Unknown()),
  weeklyWindowKey: Type.Union([Type.String(), Type.Null()]),
  civilDayKey: Type.Union([Type.String(), Type.Null()]),
  templateId: Type.Union([Type.String(), Type.Null()]),
  createdAt: Type.String({ format: 'date-time' }),
})
export type ExportInsight = Static<typeof ExportInsight>

export const ExportMemoryFact = Type.Object({
  moodEntryId: Type.String(),
  keywords: Type.Array(Type.String()),
  moodSignal: Type.Union([Type.String(), Type.Null()]),
  themes: Type.Array(Type.String()),
  openThread: Type.Union([
    Type.Object({ label: Type.String(), feeling: Type.String() }),
    Type.Null(),
  ]),
  lens: Type.Union([Type.String(), Type.Null()]),
  createdAt: Type.String({ format: 'date-time' }),
})
export type ExportMemoryFact = Static<typeof ExportMemoryFact>

// `outcome` and each answer's `kind` are plain strings on the way out, never a
// narrowed union: an export file is read by whatever the user opens it with, and
// a shape that has to be widened later is a shape that broke something first.
// Nothing numeric appears here — a column of numbers in an export file is the
// same total §18.4 bans anywhere else.
export const ExportQuestionSetResponse = Type.Object({
  outcome: Type.String(),
  itemSetVersion: Type.String(),
  consentVersion: Type.String(),
  answers: Type.Array(QuestionAnswer),
  createdAt: Type.String({ format: 'date-time' }),
})
export type ExportQuestionSetResponse = Static<typeof ExportQuestionSetResponse>

type Holds<T extends true> = T
export type ExportedResponseCarriesNoNumericField = Holds<
  CarriesNoNumericField<ExportQuestionSetResponse>
>

// `kind`, `status` and `level` are plain strings for the same reason as
// `outcome` above: the export is read by whatever the user opens it with.
export const ExportAwarenessHypothesis = Type.Object({
  key: Type.String(),
  kind: Type.String(),
  statementKey: Type.String(),
  params: Type.Record(Type.String(), Type.String()),
  status: Type.String(),
  level: Type.String(),
  probability: Type.Number(),
  support: Type.Number(),
  validFrom: Type.String({ format: 'date-time' }),
  invalidAt: Type.Union([Type.String({ format: 'date-time' }), Type.Null()]),
  recordedAt: Type.String({ format: 'date-time' }),
  expiredAt: Type.Union([Type.String({ format: 'date-time' }), Type.Null()]),
  lastSeenAt: Type.String({ format: 'date-time' }),
  evidenceIds: Type.Array(Type.String()),
  basedOn: Type.Array(Type.String()),
})
export type ExportAwarenessHypothesis = Static<typeof ExportAwarenessHypothesis>

export const ExportAwarenessClaim = Type.Object({
  hypothesisKey: Type.String(),
  verdict: Type.String(),
  actor: Type.String(),
  at: Type.String({ format: 'date-time' }),
})
export type ExportAwarenessClaim = Static<typeof ExportAwarenessClaim>

export const ExportAwarenessState = Type.Object({
  associationsRunDay: Type.Union([Type.String(), Type.Null()]),
  echoesDay: Type.Union([Type.String(), Type.Null()]),
  echoesKey: Type.Union([Type.String(), Type.Null()]),
  previousEchoesKey: Type.Union([Type.String(), Type.Null()]),
  updatedAt: Type.String({ format: 'date-time' }),
})
export type ExportAwarenessState = Static<typeof ExportAwarenessState>

export const ExportAwarenessOpportunity = Type.Object({
  key: Type.String(),
  type: Type.String(),
  localDay: Type.String(),
  status: Type.String(),
  createdAt: Type.String({ format: 'date-time' }),
})
export type ExportAwarenessOpportunity = Static<typeof ExportAwarenessOpportunity>

export const ExportClientSighting = Type.Object({
  platform: Type.String(),
  appVersion: Type.String(),
  firstSeenAt: Type.String({ format: 'date-time' }),
  lastSeenAt: Type.String({ format: 'date-time' }),
})
export type ExportClientSighting = Static<typeof ExportClientSighting>

// The export carries one stored fact the /me contract does not: whether the
// account asked to be left out of the room's sky census. Art. 15 completeness
// covers an exercised opt-out, and `null` — never asked — is a third state that
// must survive the export rather than flatten into "included".
export const ExportAwarenessConsent = Type.Object({
  standing: AwarenessConsentStanding,
  grantedAt: Type.Union([Type.String({ format: 'date-time' }), Type.Null()]),
  version: Type.Union([Type.String(), Type.Null()]),
  locale: Type.Union([Type.String(), Type.Null()]),
  withdrawnAt: Type.Union([Type.String({ format: 'date-time' }), Type.Null()]),
})
export type ExportAwarenessConsent = Static<typeof ExportAwarenessConsent>

export const ExportUser = Type.Object({
  ...User.properties,
  roomSkyExcluded: Type.Union([Type.Boolean(), Type.Null()]),
  // The questionnaire consent act, for the same Art. 15 reason: it is a stored
  // fact about the person, and its three states — never asked, refused, granted
  // — must survive the export rather than flatten into two.
  questionsConsentStanding: QuestionsConsentStanding,
  questionsConsentAt: Type.Union([Type.String({ format: 'date-time' }), Type.Null()]),
  questionsConsentVersion: Type.Union([Type.String(), Type.Null()]),
  awarenessConsent: ExportAwarenessConsent,
  awarenessIntroShownAt: Type.Optional(
    Type.Union([Type.String({ format: 'date-time' }), Type.Null()]),
  ),
  termsAcceptedVersion: Type.Optional(Type.Union([Type.String(), Type.Null()])),
  termsAcceptedAt: Type.Optional(Type.Union([Type.String({ format: 'date-time' }), Type.Null()])),
  termsDeclinedAt: Type.Optional(Type.Union([Type.String({ format: 'date-time' }), Type.Null()])),
})
export type ExportUser = Static<typeof ExportUser>

export const ExportLabelMention = Type.Object({
  moodEntryId: Type.String(),
  mention: Type.String(),
  span: Type.String(),
  capturedAt: Type.String({ format: 'date-time' }),
  removed: Type.Boolean(),
  removedAt: Type.Union([Type.String({ format: 'date-time' }), Type.Null()]),
})
export type ExportLabelMention = Static<typeof ExportLabelMention>

export const ExportDreamLabelMention = Type.Object({
  dreamEntryId: Type.String(),
  mention: Type.String(),
  span: Type.String(),
  capturedAt: Type.String({ format: 'date-time' }),
  removed: Type.Boolean(),
  removedAt: Type.Union([Type.String({ format: 'date-time' }), Type.Null()]),
  staleAt: Type.Union([Type.String({ format: 'date-time' }), Type.Null()]),
})
export type ExportDreamLabelMention = Static<typeof ExportDreamLabelMention>

export const ExportLabel = Type.Object({
  kind: Type.String(),
  key: Type.String(),
  display: Type.Union([Type.String(), Type.Null()]),
  createdAt: Type.String({ format: 'date-time' }),
  lastSeenAt: Type.String({ format: 'date-time' }),
  mentions: Type.Array(ExportLabelMention),
  dreamMentions: Type.Optional(Type.Array(ExportDreamLabelMention)),
})
export type ExportLabel = Static<typeof ExportLabel>

export const ExportThreadChoice = Type.Object({
  moodEntryId: Type.String(),
  label: Type.String(),
  chosenAt: Type.Union([Type.String({ format: 'date-time' }), Type.Null()]),
  declinedAt: Type.Union([Type.String({ format: 'date-time' }), Type.Null()]),
  droppedAt: Type.Union([Type.String({ format: 'date-time' }), Type.Null()]),
  resumedAt: Type.Union([Type.String({ format: 'date-time' }), Type.Null()]),
  resumedInEntryId: Type.Union([Type.String(), Type.Null()]),
  createdAt: Type.String({ format: 'date-time' }),
})
export type ExportThreadChoice = Static<typeof ExportThreadChoice>

export const ExportEntryReply = Type.Object({
  moodEntryId: Type.String(),
  turn: Type.Integer(),
  text: Type.String(),
  answer: Type.Union([Type.String(), Type.Null()]),
  answerSource: Type.Union([Type.String(), Type.Null()]),
  safetyFlag: Type.Boolean(),
  createdAt: Type.String({ format: 'date-time' }),
  answeredAt: Type.Union([Type.String({ format: 'date-time' }), Type.Null()]),
})
export type ExportEntryReply = Static<typeof ExportEntryReply>

export const UserExport = Type.Object({
  exportedAt: Type.String({ format: 'date-time' }),
  version: Type.Literal(2),
  user: ExportUser,
  entries: Type.Array(ExportEntry),
  dreams: Type.Array(ExportDream),
  essayStates: Type.Array(ExportEssayState),
  insights: Type.Array(ExportInsight),
  memoryFacts: Type.Array(ExportMemoryFact),
  questionSetResponses: Type.Array(ExportQuestionSetResponse),
  awarenessHypotheses: Type.Array(ExportAwarenessHypothesis),
  awarenessClaims: Type.Array(ExportAwarenessClaim),
  awarenessState: Type.Union([ExportAwarenessState, Type.Null()]),
  awarenessOpportunities: Type.Array(ExportAwarenessOpportunity),
  clientSightings: Type.Array(ExportClientSighting),
  fieldNotes: Type.Object({ safetyFlag: Type.String() }),
  labels: Type.Array(ExportLabel),
  threadChoices: Type.Array(ExportThreadChoice),
  entryReplies: Type.Array(ExportEntryReply),
})
export type UserExport = Static<typeof UserExport>
