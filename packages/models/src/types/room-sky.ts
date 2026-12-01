import { Type, type Static } from '@sinclair/typebox'

export const RoomSkyCondition = Type.Union([
  Type.Literal('clear'),
  Type.Literal('cloud'),
  Type.Literal('rain'),
  Type.Literal('mist'),
  Type.Literal('snow'),
  Type.Literal('scattered'),
])
export type RoomSkyCondition = Static<typeof RoomSkyCondition>

export const RoomSkyShare = Type.Union([Type.Literal('most'), Type.Literal('half')])
export type RoomSkyShare = Static<typeof RoomSkyShare>

// Omitted, not null, when the condition is `scattered`: no share is being
// claimed at all, and a `null` share would invite a sentence about the absence
// of a majority rather than about the many skies.
export const RoomSky = Type.Object({
  condition: RoomSkyCondition,
  share: Type.Optional(RoomSkyShare),
  computedAt: Type.String({ format: 'date-time' }),
})
export type RoomSky = Static<typeof RoomSky>
