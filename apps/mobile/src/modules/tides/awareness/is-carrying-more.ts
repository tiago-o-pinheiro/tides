import { analyze, meetsLevel } from '@tides/awareness-engine'
import {
  MOOD_WEIGHT_SIGNAL,
  TIDES_SHIFT_WINDOWS,
  toAwarenessEvents,
  type AwarenessEntry,
} from './tides-awareness-adapter'

export const isCarryingMore = (entries: readonly AwarenessEntry[], now: Date): boolean => {
  const { observations } = analyze({
    events: toAwarenessEvents(entries),
    signals: [MOOD_WEIGHT_SIGNAL],
    asOf: now.toISOString(),
    windows: TIDES_SHIFT_WINDOWS,
  })
  return observations.some(
    (observation) =>
      observation.signal === MOOD_WEIGHT_SIGNAL.key &&
      observation.direction === 'higher' &&
      meetsLevel(observation.confidence, 'moderate'),
  )
}
