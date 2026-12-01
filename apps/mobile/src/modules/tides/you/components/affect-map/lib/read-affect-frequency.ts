import { rankCategories } from '@tides/awareness-engine'
import { affectMap } from '@tides/styleguide'
import {
  type AffectEntryRow,
  type AffectReading,
  type AffectSentence,
  type BySlot,
  type MoodLabelState,
  type MoodSlot,
} from './affect-map.types'
import { sortChronologically } from './chronology'
import { isMoodSlot, MOOD_SLOTS } from './mood-anchors'

const { minEntriesForField, recentEntries } = affectMap

const LEADER_MIN_SHARE = 0.3
const LEADER_MIN_COUNT = 3
const SECOND_MIN_SHARE = 0.15
const SECOND_MIN_COUNT = 3

const ALL_RECEDED: BySlot<MoodLabelState> = [
  'receded',
  'receded',
  'receded',
  'receded',
  'receded',
]

const labelStatesFor = (lit: MoodSlot, second: MoodSlot | null): BySlot<MoodLabelState> => {
  const stateFor = (slot: MoodSlot): MoodLabelState =>
    slot === lit ? 'lit' : slot === second ? 'second' : 'receded'
  return [stateFor(0), stateFor(1), stateFor(2), stateFor(3), stateFor(4)]
}

const recededReading = (
  sentence: AffectSentence,
  a11yKey: AffectReading['a11yKey'],
): AffectReading => ({
  sentence,
  labelStates: ALL_RECEDED,
  ladderOrder: MOOD_SLOTS,
  a11yKey,
})

const thinReading = (a11yKey: AffectReading['a11yKey']): AffectReading =>
  recededReading({ kind: 'thin', key: 'you.map.line.thin' }, a11yKey)

const recentSlots = (rows: readonly AffectEntryRow[]): MoodSlot[] => {
  const placed: MoodSlot[] = []
  for (const row of sortChronologically(rows)) {
    if (isMoodSlot(row.moodSlot)) placed.push(row.moodSlot)
  }
  return placed.slice(-recentEntries)
}

export const readAffectFrequency = (rows: readonly AffectEntryRow[]): AffectReading => {
  if (rows.length === 0) {
    return recededReading({ kind: 'zero', key: 'you.map.zero.primary' }, 'you.map.a11y.zero')
  }
  if (rows.length === 1 && isMoodSlot(rows[0]?.moodSlot)) {
    return recededReading({ kind: 'first', key: 'you.map.line.first' }, 'you.map.a11y.thin')
  }
  if (rows.length < minEntriesForField) return thinReading('you.map.a11y.thin')

  const recent = recentSlots(rows)
  const ranked = rankCategories(recent, MOOD_SLOTS).map(({ category, count, lastIndex }) => ({
    slot: category,
    count,
    lastSeenAt: lastIndex,
  }))
  const leader = ranked[0]
  if (leader === undefined || leader.count < LEADER_MIN_COUNT) {
    return thinReading('you.map.a11y')
  }
  if (leader.count / recent.length < LEADER_MIN_SHARE) {
    return recededReading({ kind: 'even', key: 'you.map.line.even' }, 'you.map.a11y')
  }

  const runnerUp = ranked[1]
  const second =
    runnerUp !== undefined &&
    runnerUp.count >= SECOND_MIN_COUNT &&
    runnerUp.count / recent.length >= SECOND_MIN_SHARE
      ? runnerUp
      : null

  const sentence: AffectSentence =
    second === null
      ? { kind: 'one', key: 'you.map.line.one', w1: leader.slot }
      : { kind: 'two', key: 'you.map.line.two', w1: leader.slot, w2: second.slot }

  return {
    sentence,
    labelStates: labelStatesFor(leader.slot, second === null ? null : second.slot),
    ladderOrder: ranked.map((entry) => entry.slot),
    a11yKey: 'you.map.a11y',
  }
}
