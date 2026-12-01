import { weeklySkyArtKey, type AstroArtKey } from '../../../common/lib/astro-art'
import { currentLocalWeek, localWeekKey } from './local-week'

export const horoscopeArtKey = (weekStartIso: string | null, now: Date = new Date()): AstroArtKey =>
  weeklySkyArtKey(weekStartIso ?? localWeekKey(currentLocalWeek(now).weekStart))
