import { Platform } from 'react-native'
import { isPlatformFeatureAvailable } from '@tides/models'
import type { SupportedLocale, TranslationKey } from '@tides/translations'
import type { PhaseName } from '@tides/astro'
import { getActiveLanguage } from '../../language/active-language'
import type { TranslateFn } from '../../language/use-translate'
import {
  buildDailySkyNote,
  dailySkyNoteDayKey,
  deviceTimeZone,
} from '../../tides/hooks/daily-sky-note.lib'
import type { ZodiacSignLabel } from '../next-moon-sign-transitions'

export const MOON_PHASE_ID_PREFIX = 'tides-moon-phase-'
export const MOON_SIGN_ID_PREFIX = 'tides-moon-sign-'
export const DAILY_REMINDER_ID_PREFIX = 'tides-daily-reminder-'

export const MOON_PHASE_COPY_KEYS: Record<
  PhaseName,
  { title: 'notify.moon-phase.new.title' | 'notify.moon-phase.first-quarter.title' | 'notify.moon-phase.full.title' | 'notify.moon-phase.third-quarter.title'
    body: 'notify.moon-phase.new.body' | 'notify.moon-phase.first-quarter.body' | 'notify.moon-phase.full.body' | 'notify.moon-phase.third-quarter.body' } | null
> = {
  new: {
    title: 'notify.moon-phase.new.title',
    body: 'notify.moon-phase.new.body',
  },
  firstQuarter: {
    title: 'notify.moon-phase.first-quarter.title',
    body: 'notify.moon-phase.first-quarter.body',
  },
  full: {
    title: 'notify.moon-phase.full.title',
    body: 'notify.moon-phase.full.body',
  },
  thirdQuarter: {
    title: 'notify.moon-phase.third-quarter.title',
    body: 'notify.moon-phase.third-quarter.body',
  },
  waxingCrescent: null,
  waxingGibbous: null,
  waningGibbous: null,
  waningCrescent: null,
}

export const DAILY_REMINDER_COPY_KEYS: { title: TranslationKey; body: TranslationKey } = {
  title: 'notify.daily-reminder.title',
  body: 'notify.daily-reminder.body',
}

const SKY_NOTE_BODY_HORIZON_MS = 48 * 60 * 60 * 1000

export const dailyReminderBody = (
  at: Date,
  now: Date,
  t: TranslateFn,
  timeZone: string = deviceTimeZone(),
  language: SupportedLocale = getActiveLanguage(),
): string => {
  const generic = t(DAILY_REMINDER_COPY_KEYS.body)
  if (at.getTime() - now.getTime() > SKY_NOTE_BODY_HORIZON_MS) return generic
  const note = buildDailySkyNote(
    dailySkyNoteDayKey(at, timeZone),
    timeZone,
    language,
    isPlatformFeatureAvailable('astrology', Platform.OS),
  )
  return note?.text ?? generic
}

export const MOON_SIGN_COPY_KEYS: Record<
  ZodiacSignLabel,
  { title: TranslationKey; body: TranslationKey }
> = {
  Aries: { title: 'notify.moon-sign.aries.title', body: 'notify.moon-sign.aries.body' },
  Taurus: { title: 'notify.moon-sign.taurus.title', body: 'notify.moon-sign.taurus.body' },
  Gemini: { title: 'notify.moon-sign.gemini.title', body: 'notify.moon-sign.gemini.body' },
  Cancer: { title: 'notify.moon-sign.cancer.title', body: 'notify.moon-sign.cancer.body' },
  Leo: { title: 'notify.moon-sign.leo.title', body: 'notify.moon-sign.leo.body' },
  Virgo: { title: 'notify.moon-sign.virgo.title', body: 'notify.moon-sign.virgo.body' },
  Libra: { title: 'notify.moon-sign.libra.title', body: 'notify.moon-sign.libra.body' },
  Scorpio: { title: 'notify.moon-sign.scorpio.title', body: 'notify.moon-sign.scorpio.body' },
  Sagittarius: { title: 'notify.moon-sign.sagittarius.title', body: 'notify.moon-sign.sagittarius.body' },
  Capricorn: { title: 'notify.moon-sign.capricorn.title', body: 'notify.moon-sign.capricorn.body' },
  Aquarius: { title: 'notify.moon-sign.aquarius.title', body: 'notify.moon-sign.aquarius.body' },
  Pisces: { title: 'notify.moon-sign.pisces.title', body: 'notify.moon-sign.pisces.body' },
}

export const shiftIntoMorning = (at: Date, now: Date): Date => {
  const hour = at.getHours()
  if (hour >= 8 && hour < 22) return at
  const shifted = new Date(at)
  if (hour < 8) {
    shifted.setHours(8, 1, 0, 0)
  } else {
    shifted.setDate(shifted.getDate() + 1)
    shifted.setHours(8, 1, 0, 0)
  }
  if (shifted.getTime() < now.getTime()) {
    shifted.setTime(now.getTime() + 60 * 1000)
  }
  return shifted
}
