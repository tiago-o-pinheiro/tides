import type { SupportedLocale } from '@tides/translations'
import type { WidgetPayload } from './payload.types'

export type WidgetSyncKey = {
  dayKey: string
  locale: SupportedLocale
  timeZone: string
  todayDayKey: string | null
  todayMoodIdx: number | null
  todayMoodSlot: number | null
  todayIntensity: number | null
  southern: boolean | null
}

export const deriveWidgetSyncKey = (payload: WidgetPayload | null): WidgetSyncKey | null => {
  const firstDay = payload?.days[0]
  if (!payload || !firstDay) return null
  return {
    dayKey: firstDay.dayKey,
    locale: payload.locale,
    timeZone: payload.timeZone,
    todayDayKey: payload.today?.dayKey ?? null,
    todayMoodIdx: payload.today?.moodIdx ?? null,
    todayMoodSlot: payload.today?.moodSlot ?? null,
    todayIntensity: payload.today?.intensity ?? null,
    southern: payload.southern ?? null,
  }
}

export const widgetSyncKeysMatch = (
  candidate: WidgetSyncKey,
  stored: WidgetSyncKey | null,
): boolean =>
  stored !== null &&
  candidate.dayKey === stored.dayKey &&
  candidate.locale === stored.locale &&
  candidate.timeZone === stored.timeZone &&
  candidate.todayDayKey === stored.todayDayKey &&
  candidate.todayMoodIdx === stored.todayMoodIdx &&
  candidate.todayMoodSlot === stored.todayMoodSlot &&
  candidate.todayIntensity === stored.todayIntensity &&
  candidate.southern === stored.southern
