import * as Sentry from '@sentry/react-native'
import { getSky, localDayKeyOf, shiftDayKey } from '@tides/astro'
import { translate, type SupportedLocale } from '@tides/translations'
import {
  buildAnticipationSkyNote,
  buildDailySkyNote,
} from '../tides/hooks/daily-sky-note.lib'
import { isSignName, MOON_PHASE_KEY, SIGN_KEY } from '../tides/tides.layout'
import { localNoonUtc } from './local-noon-utc'
import { readSouthernHemisphere } from './resolve-southern-hemisphere'
import {
  WIDGET_DAY_HORIZON,
  WIDGET_PAYLOAD_VERSION,
  type WidgetDay,
  type WidgetPayload,
  type WidgetToday,
} from './payload.types'

const yieldToJS = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0))

const fallbackWidgetDay = (dayKey: string): WidgetDay => ({
  dayKey,
  skyNoteText: null,
  anticipationText: null,
  phaseName: null,
  moonSignName: null,
  illumination: null,
  waxing: null,
  skyNoteFamily: null,
  anticipationFamily: null,
})

const buildWidgetDay = async (
  dayKey: string,
  timeZone: string,
  locale: SupportedLocale,
  sampleAt: Date,
  astrologyEnabled: boolean,
): Promise<WidgetDay> => {
  const skyNote = buildDailySkyNote(dayKey, timeZone, locale, astrologyEnabled)
  await yieldToJS()

  const anticipation = buildAnticipationSkyNote(dayKey, timeZone, locale, astrologyEnabled)
  await yieldToJS()

  const sky = getSky(sampleAt)
  const moonSignName =
    astrologyEnabled && sky.moon.sign !== undefined && isSignName(sky.moon.sign)
      ? translate({ id: SIGN_KEY[sky.moon.sign] }, locale)
      : null

  return {
    dayKey,
    skyNoteText: skyNote?.text ?? null,
    anticipationText: anticipation?.text ?? null,
    phaseName: translate({ id: MOON_PHASE_KEY[sky.moonPhase.phase] }, locale),
    moonSignName,
    illumination: sky.moonPhase.illumination,
    waxing: sky.moonPhase.waxing,
    skyNoteFamily: skyNote?.family ?? null,
    anticipationFamily: anticipation?.family ?? null,
  }
}

const safeBuildWidgetDay = async (
  dayKey: string,
  timeZone: string,
  locale: SupportedLocale,
  sampleAt: Date,
  astrologyEnabled: boolean,
): Promise<WidgetDay> => {
  try {
    return await buildWidgetDay(dayKey, timeZone, locale, sampleAt, astrologyEnabled)
  } catch (error) {
    Sentry.captureException(error instanceof Error ? error : new Error(String(error)), {
      tags: { operation: 'widget-payload-day' },
      extra: { dayKey, timeZone, locale },
    })
    return fallbackWidgetDay(dayKey)
  }
}

export const buildWidgetPayload = async (args: {
  now: Date
  timeZone: string
  locale: SupportedLocale
  today: WidgetToday
  shouldContinue?: () => boolean
  astrologyEnabled?: boolean
}): Promise<WidgetPayload | null> => {
  const {
    now,
    timeZone,
    locale,
    today,
    shouldContinue = () => true,
    astrologyEnabled = false,
  } = args

  const days: WidgetDay[] = []
  let dayKey = localDayKeyOf(now, timeZone)
  for (let index = 0; index < WIDGET_DAY_HORIZON; index += 1) {
    if (!shouldContinue()) return null
    const sampleAt = index === 0 ? now : localNoonUtc(dayKey, timeZone)
    days.push(await safeBuildWidgetDay(dayKey, timeZone, locale, sampleAt, astrologyEnabled))
    dayKey = shiftDayKey(dayKey, 1)
    await yieldToJS()
  }
  if (!shouldContinue()) return null

  const southern = await readSouthernHemisphere()

  return {
    version: WIDGET_PAYLOAD_VERSION,
    locale,
    timeZone,
    days,
    today,
    ...(southern === undefined ? {} : { southern }),
  }
}
