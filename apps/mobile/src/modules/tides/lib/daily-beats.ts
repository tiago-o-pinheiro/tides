import { localDayKeyOf } from '@tides/astro'
import {
  dailyBeatsCache,
  type PersistedDailyBeats,
} from '../../../core/services/cache'

export const localDayKeyNow = (): string =>
  localDayKeyOf(new Date(), Intl.DateTimeFormat().resolvedOptions().timeZone)

const EMPTY_BEATS: PersistedDailyBeats = {
  skyNoteRevealedDay: null,
  heldCommitBeatDay: null,
}

const claim = (
  field: keyof PersistedDailyBeats,
  dayKey: string,
): boolean => {
  const stored = dailyBeatsCache.read() ?? EMPTY_BEATS
  if (stored[field] === dayKey) return false
  dailyBeatsCache.write({ ...stored, [field]: dayKey })
  return true
}

export const claimDayLineReveal = (dayKey: string): boolean =>
  claim('skyNoteRevealedDay', dayKey)

export const claimHeldCommitBeat = (dayKey: string): boolean =>
  claim('heldCommitBeatDay', dayKey)
