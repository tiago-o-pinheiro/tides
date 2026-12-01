import { Value } from '@sinclair/typebox/value'
import type { MoodEntry as PrismaMoodEntry, WeatherSnapshot as PrismaWeatherSnapshot } from '@prisma/client'
import { isSunLightBucket } from '@tides/models'
import { captureLocalHourAt } from './_capture-local-hour'
import { MoodEntry } from '../schemas/mood-entry.schema'

type MoodEntryWithWeather = PrismaMoodEntry & {
  weatherSnapshot?: PrismaWeatherSnapshot | null
}

const writtenPlaceOf = (
  row: MoodEntryWithWeather,
): { placeLabel: string; placeLat: number; placeLng: number } | null =>
  row.placeLabel !== null && row.placeLat !== null && row.placeLng !== null
    ? { placeLabel: row.placeLabel, placeLat: row.placeLat, placeLng: row.placeLng }
    : null

export const encodeMoodEntry = (row: MoodEntryWithWeather): MoodEntry => {
  const ws = row.weatherSnapshot
  const weather = ws
    ? {
        temperatureC: ws.temperatureC,
        apparentTemperatureC: ws.apparentTemperatureC,
        weatherCode: ws.weatherCode,
        cloudCoverPct: ws.cloudCoverPct,
        precipitationMm: ws.precipitationMm,
        humidityPct: ws.humidityPct,
        pressureHpa: ws.pressureHpa,
        windSpeedMs: ws.windSpeedMs,
        isDay: ws.isDay,
        uvIndexMax: ws.uvIndexMax,
        sunriseAt: ws.sunriseAt ? ws.sunriseAt.toISOString() : null,
        sunsetAt: ws.sunsetAt ? ws.sunsetAt.toISOString() : null,
      }
    : null

  const captureLocalHour = captureLocalHourAt(row.capturedAt, row.placeLat, row.placeLng)

  return Value.Encode(MoodEntry, {
    id: row.id,
    userId: row.userId,
    intensity: row.intensity,
    moodSlot: row.moodSlot ?? null,
    descriptor: row.descriptor,
    reflection: row.reflection,
    capturedAt: row.capturedAt.toISOString(),
    weather,
    moonPhase: row.moonPhase ?? null,
    moonSign: row.moonSign ?? null,
    ...(row.safetyFlag === true ? { safetyFlag: true } : {}),
    ...(isSunLightBucket(row.lightBucket) ? { lightBucket: row.lightBucket } : {}),
    ...(writtenPlaceOf(row) ?? {}),
    ...(captureLocalHour === null ? {} : { captureLocalHour }),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  })
}
