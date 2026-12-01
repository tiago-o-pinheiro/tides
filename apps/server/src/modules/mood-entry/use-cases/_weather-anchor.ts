import { Prisma } from '@prisma/client'
import { LIVE_ANCHOR_MAX_FIX_AGE_MS, snapToGrid } from '@tides/models'
import { type WeatherSnapshotInput } from '../../weather/open-meteo.client'

export const REPLAY_WEATHER_THRESHOLD_MS = 3 * 60 * 60 * 1000

export type WeatherAnchorCoords = { lat: number; lng: number }

export const boundedWeatherCoords = (
  lat: number | undefined,
  lng: number | undefined,
): WeatherAnchorCoords | null =>
  lat != null &&
  lng != null &&
  lat >= -90 &&
  lat <= 90 &&
  lng >= -180 &&
  lng <= 180
    ? { lat: snapToGrid(lat), lng: snapToGrid(lng) }
    : null

export const isFinalLiveAnchor = (
  coords: WeatherAnchorCoords | null,
  fixAgeMs: number | undefined,
): boolean =>
  coords !== null && fixAgeMs !== undefined && fixAgeMs <= LIVE_ANCHOR_MAX_FIX_AGE_MS

export const isWeatherFetchedAfterCapture = (
  capturedAt: Date,
  now: Date = new Date(),
): boolean => now.getTime() - capturedAt.getTime() > REPLAY_WEATHER_THRESHOLD_MS

export const weatherSnapshotFields = (
  weather: WeatherSnapshotInput,
  provenance: { isReplayFetched: boolean; isLiveAnchored: boolean },
): Prisma.WeatherSnapshotCreateWithoutMoodEntryInput => ({
  temperatureC: weather.temperatureC,
  apparentTemperatureC: weather.apparentTemperatureC,
  weatherCode: weather.weatherCode,
  cloudCoverPct: weather.cloudCoverPct,
  precipitationMm: weather.precipitationMm,
  humidityPct: weather.humidityPct,
  pressureHpa: weather.pressureHpa,
  windSpeedMs: weather.windSpeedMs,
  isDay: weather.isDay,
  uvIndexMax: weather.uvIndexMax,
  sunriseAt: weather.sunriseAt,
  sunsetAt: weather.sunsetAt,
  isReplayFetched: provenance.isReplayFetched,
  isLiveAnchored: provenance.isLiveAnchored,
})
