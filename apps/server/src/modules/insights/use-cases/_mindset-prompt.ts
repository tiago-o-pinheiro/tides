import type { Prisma } from '@prisma/client'
import type { SupportedLocale } from '@tides/translations'
import { getTimeOfDay, type TimeOfDay } from '@tides/astro'
import type { MindsetTier, MindsetTimeOfDay, MindsetTokens } from '@tides/insights'
import {
  type MoonForPrompt,
  type ThemeTokensForPrompt,
  type WeatherForPrompt,
} from '../../../services/ai/build-prompt'
import type { MindsetPromptInput } from '../../../services/ai/build-mindset-prompt'
import type { MindsetTokenUserContext } from './assemble-mindset-tokens'
import { dateTimePartsInZone } from './insight-date-math'

export type MoodEntryRow = {
  id: string
  intensity: number
  descriptor: string
  reflection: string
  moodSlot: number | null
  capturedAt: Date
  localDayKey?: string | null
  safetyFlag?: boolean
  moonPhase: Prisma.JsonValue | null
  astroSnapshot: Prisma.JsonValue | null
  weatherSnapshot: {
    temperatureC: number | null
    weatherCode: number | null
    cloudCoverPct: number | null
    precipitationMm: number | null
    apparentTemperatureC?: number | null
    windSpeedMs?: number | null
    pressureHpa?: number | null
    sunriseAt?: Date | null
    sunsetAt?: Date | null
    isLiveAnchored?: boolean | null
    isReplayFetched?: boolean | null
  } | null
}

export const isoDate = (date: Date): string => date.toISOString().slice(0, 10)

export const clampIntensity = (intensity: number): 1 | 2 | 3 | 4 | 5 =>
  Math.max(1, Math.min(5, Math.round(intensity))) as 1 | 2 | 3 | 4 | 5

export const readMoonPhase = (raw: Prisma.JsonValue | null): MoonForPrompt | null => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const obj = raw as Record<string, unknown>
  const phase = typeof obj['phase'] === 'string' ? (obj['phase'] as string) : undefined
  const illumination =
    typeof obj['illumination'] === 'number' ? (obj['illumination'] as number) : undefined
  if (!phase && illumination === undefined) return null
  return { phase, illumination }
}

export const timeOfDayForMindset = (date: Date): MindsetTimeOfDay => {
  const tod: TimeOfDay = getTimeOfDay(date)
  return tod === 'noon' ? 'afternoon' : tod
}

export const mindsetTimeOfDayFromLocalHour = (hour: number): MindsetTimeOfDay => {
  if (hour >= 5 && hour < 12) return 'morning'
  if (hour >= 12 && hour < 19) return 'afternoon'
  if (hour >= 19 && hour < 22) return 'evening'
  return 'night'
}

export const mindsetTimeOfDayFromOffset = (
  capturedAt: Date,
  utcOffsetSeconds: number,
): MindsetTimeOfDay => {
  const localMs = capturedAt.getTime() + utcOffsetSeconds * 1000
  const localHour = new Date(localMs).getUTCHours()
  return mindsetTimeOfDayFromLocalHour(localHour)
}

/**
 * Fallback tier below a live weather offset: a device-reported IANA zone,
 * used for users with no saved location so the mindset dispatch doesn't fall
 * straight to the server process's own UTC hours (`timeOfDayForMindset`).
 */
export const mindsetTimeOfDayFromZone = (
  capturedAt: Date,
  zone: string,
): MindsetTimeOfDay | null => {
  try {
    const { hour } = dateTimePartsInZone(capturedAt, zone)
    return mindsetTimeOfDayFromLocalHour(hour)
  } catch {
    return null
  }
}

export const plainWeather = (ws: MoodEntryRow['weatherSnapshot']): string | null => {
  if (!ws || ws.temperatureC === null) return null
  const temp = `${ws.temperatureC.toFixed(0)}°C`
  if (ws.precipitationMm !== null && ws.precipitationMm > 0) return `${temp}, some rain`
  if (ws.cloudCoverPct !== null && ws.cloudCoverPct >= 70) return `${temp}, grey and overcast`
  if (ws.cloudCoverPct !== null && ws.cloudCoverPct <= 20) return `${temp}, clear`
  return temp
}

export const themeTokensForPrompt = (tokens: MindsetTokens): ThemeTokensForPrompt => ({
  lifeArea: tokens.lifeArea,
  signTheme: tokens.moonTheme,
  phaseTone: tokens.phaseTone,
})

export const mindsetPromptFromTokens = (tokens: MindsetTokens): MindsetPromptInput => ({
  locale: tokens.locale as SupportedLocale,
  timeOfDay: tokens.timeOfDay,
  moodWord: tokens.moodWord,
  moodIntensity: tokens.moodIntensity,
  lifeArea: tokens.lifeArea,
  signTheme: tokens.moonTheme,
  signTexture: tokens.moonTexture,
  phaseTone: tokens.phaseTone,
  weather: tokens.weather,
})

export const isWeatherLiveAnchored = (ws: MoodEntryRow['weatherSnapshot']): boolean =>
  ws?.isLiveAnchored === true && ws?.isReplayFetched !== true

/**
 * Gate for the post-entry composers (daily + mindset) and for pattern
 * detection. Unlike `isWeatherLiveAnchored` — which the weekly digest keeps,
 * because it names a specific day's weather back to the user and being wrong
 * about where they were matters there — this one only has to rule out
 * replayed/stale snapshots. A snapshot fetched fresh for the saved location is
 * just as true as one fetched from a live fix.
 */
export const isWeatherPromptTrusted = (ws: MoodEntryRow['weatherSnapshot']): boolean =>
  ws !== null && ws.isReplayFetched !== true

export type DailyThread = {
  weather: WeatherForPrompt | null
  themeTokens: ThemeTokensForPrompt | null
}

// Trusted weather always reaches the daily composer and the undercurrent
// tokens ride beside it as a secondary line (depth brief §4 reversed by Tiago,
// 2026-10-07). The function stays so the dispatch keeps one place that decides
// what the composer is handed.
export const selectDailyThread = (input: {
  weather: WeatherForPrompt | null
  themeTokens: ThemeTokensForPrompt | null
}): DailyThread => ({ weather: input.weather, themeTokens: input.themeTokens })

export const readWeather = (ws: MoodEntryRow['weatherSnapshot']): WeatherForPrompt | null => {
  if (!ws) return null
  return {
    temperatureC: ws.temperatureC,
    weatherCode: ws.weatherCode,
    cloudCoverPct: ws.cloudCoverPct,
    precipitationMm: ws.precipitationMm,
  }
}

export const moonForCanned = (raw: Prisma.JsonValue | null): string | null => {
  const m = readMoonPhase(raw)
  return m?.phase ?? null
}

export const weatherForCanned = (ws: MoodEntryRow['weatherSnapshot']): string | null => {
  if (!ws || ws.temperatureC === null) return null
  return `${ws.temperatureC.toFixed(0)}°C`
}

export const mindsetTierFor = (
  user: MindsetTokenUserContext,
  isPremium: boolean,
): MindsetTier =>
  isPremium &&
  user.birthTime !== null &&
  typeof user.birthPlaceLat === 'number' &&
  typeof user.birthPlaceLng === 'number'
    ? 'full'
    : 'half'
