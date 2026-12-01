import { Type, type Static } from '@sinclair/typebox'

export const MEMORY_THEMES = [
  'belonging',
  'closeness',
  'conflict',
  'care-of-others',
  'being-seen',
  'self-worth',
  'self-expression',
  'autonomy',
  'body',
  'sleep',
  'work',
  'money',
  'home',
  'time-and-pace',
  'responsibility',
  'change',
  'endings',
  'beginnings',
  'uncertainty',
  'meaning',
  'solitude',
  'pleasure',
] as const

export const MemoryTheme = Type.Union(MEMORY_THEMES.map((theme) => Type.Literal(theme)))
export type MemoryTheme = (typeof MEMORY_THEMES)[number]

export const isMemoryTheme = (value: string): value is MemoryTheme =>
  (MEMORY_THEMES as readonly string[]).includes(value)

export const AWARENESS_LOCAL_DAY_PATTERN = '^\\d{4}-\\d{2}-\\d{2}$'
export const AWARENESS_KEY_MAX_LENGTH = 200

const WordSlot = Type.Union([
  Type.Literal(0),
  Type.Literal(1),
  Type.Literal(2),
  Type.Literal(3),
  Type.Literal(4),
])

export const AwarenessSentence = Type.Union([
  Type.Object({ template: Type.Union([Type.Literal('shift.heavier'), Type.Literal('shift.lighter')]) }),
  Type.Object({
    template: Type.Union([
      Type.Literal('theme-shift.more'),
      Type.Literal('theme-shift.less'),
      Type.Literal('theme-mood.heavier'),
      Type.Literal('theme-mood.lighter'),
    ]),
    theme: MemoryTheme,
  }),
  Type.Object({
    template: Type.Union([Type.Literal('word-shift.more'), Type.Literal('word-shift.less')]),
    wordSlot: WordSlot,
  }),
])
export type AwarenessSentence = Static<typeof AwarenessSentence>

export const AwarenessImpressionState = Type.Union([
  Type.Literal('unverified'),
  Type.Literal('confirmed'),
  Type.Literal('set-aside'),
])
export type AwarenessImpressionState = Static<typeof AwarenessImpressionState>

export const AwarenessImpressionGroup = Type.Union([Type.Literal('shifting'), Type.Literal('holding')])
export type AwarenessImpressionGroup = Static<typeof AwarenessImpressionGroup>

export const AwarenessImpression = Type.Object({
  key: Type.String(),
  sentence: AwarenessSentence,
  evidence: Type.Object({ count: Type.Integer(), since: Type.String() }),
  state: AwarenessImpressionState,
  group: AwarenessImpressionGroup,
})
export type AwarenessImpression = Static<typeof AwarenessImpression>

export const AwarenessConsentStanding = Type.Union([
  Type.Literal('never-chosen'),
  Type.Literal('granted'),
  Type.Literal('withdrawn'),
])
export type AwarenessConsentStanding = Static<typeof AwarenessConsentStanding>

export const AwarenessConsentLocale = Type.Union([
  Type.Literal('en'),
  Type.Literal('es'),
  Type.Literal('pt-br'),
])
export type AwarenessConsentLocale = Static<typeof AwarenessConsentLocale>

export const AwarenessConsentInput = Type.Object(
  {
    decision: Type.Union([Type.Literal('granted'), Type.Literal('withdrawn'), Type.Literal('shown')]),
    locale: AwarenessConsentLocale,
    version: Type.String({ minLength: 1, maxLength: 64 }),
  },
  { additionalProperties: false },
)
export type AwarenessConsentInput = Static<typeof AwarenessConsentInput>

export const AwarenessView = Type.Object({
  impressions: Type.Array(AwarenessImpression),
  setAside: Type.Array(AwarenessImpression),
  echoes: Type.Union([Type.Object({ key: Type.String() }), Type.Null()]),
  enabled: Type.Boolean(),
  consent: AwarenessConsentStanding,
  offerable: Type.Boolean(),
})
export type AwarenessView = Static<typeof AwarenessView>

export const AwarenessClaimInput = Type.Object(
  {
    key: Type.String({ minLength: 1, maxLength: AWARENESS_KEY_MAX_LENGTH }),
    verdict: Type.Union([Type.Literal('confirm'), Type.Literal('reject'), Type.Literal('undo')]),
  },
  { additionalProperties: false },
)
export type AwarenessClaimInput = Static<typeof AwarenessClaimInput>

export const AwarenessViewQuery = Type.Object({
  localDay: Type.String({ pattern: AWARENESS_LOCAL_DAY_PATTERN }),
})
export type AwarenessViewQuery = Static<typeof AwarenessViewQuery>
