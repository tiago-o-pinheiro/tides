import { Type, type Static } from '@sinclair/typebox'
import { InsightItem } from './insight-item'

export const GlimpseSurface = Type.Union([
  Type.Literal('horoscope'),
  Type.Literal('natal'),
  Type.Literal('weekly'),
])
export type GlimpseSurface = Static<typeof GlimpseSurface>

export const GlimpseShownItem = Type.Object({
  eventKey: Type.String(),
  templateId: Type.String(),
  phase: Type.Union([Type.String(), Type.Null()]),
})
export type GlimpseShownItem = Static<typeof GlimpseShownItem>

export const GlimpseResult = Type.Object({
  surface: GlimpseSurface,
  eligible: Type.Boolean(),
  items: Type.Array(InsightItem),
})
export type GlimpseResult = Static<typeof GlimpseResult>
