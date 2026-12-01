import type { Models } from '@tides/models'
import type { MoodOrbKey } from '../../../../../../common/lib/mood-orb-keys'

export type MoodSlot = 0 | 1 | 2 | 3 | 4

export type BySlot<T> = readonly [T, T, T, T, T]

export type AffectEntryRow = Models.AffectFieldEntry

export type FieldPoint = {
  x: number
  y: number
}

export type AffectDot = {
  id: string
  slot: MoodSlot
  orbKey: MoodOrbKey
  color: string
  x: number
  y: number
  r: number
  opacity: number
  isNewest: boolean
}

export type UnplacedHaze = {
  id: string
  r: number
}

export type CentredHaze = {
  r: number
  peakAlpha: number
  color: string
}

export type AffectDrawState = 'empty' | 'thin' | 'full'

export type AffectFieldGeometry = {
  state: AffectDrawState
  centre: FieldPoint
  haze: CentredHaze
  unplacedHazes: readonly UnplacedHaze[]
  trace: readonly AffectDot[]
  traceBySlot: BySlot<readonly AffectDot[]>
  recent: readonly AffectDot[]
  recentBySlot: BySlot<readonly AffectDot[]>
  trail: readonly FieldPoint[] | null
  newest: AffectDot | null
  totalEntries: number
}

export type AffectSentence =
  | { kind: 'zero'; key: 'you.map.zero.primary' }
  | { kind: 'first'; key: 'you.map.line.first' }
  | { kind: 'thin'; key: 'you.map.line.thin' }
  | { kind: 'even'; key: 'you.map.line.even' }
  | { kind: 'one'; key: 'you.map.line.one'; w1: MoodSlot }
  | { kind: 'two'; key: 'you.map.line.two'; w1: MoodSlot; w2: MoodSlot }

export type MoodLabelState = 'lit' | 'second' | 'receded'

export type AffectReading = {
  sentence: AffectSentence
  labelStates: BySlot<MoodLabelState>
  ladderOrder: readonly MoodSlot[]
  a11yKey: 'you.map.a11y' | 'you.map.a11y.thin' | 'you.map.a11y.zero'
}

export type AffectMap = {
  field: AffectFieldGeometry
  reading: AffectReading
}
