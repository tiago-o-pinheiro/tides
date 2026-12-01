import type { FastifyBaseLogger } from 'fastify'

const FETCH_TIMEOUT_MS = 4_000

const MAX_ATTEMPTS = 2

const RETRY_DELAY_MS = 200

const TOO_MANY_REQUESTS = 429

const SERVER_ERROR_FLOOR = 500

const ENDPOINT = 'https://api.open-meteo.com/v1/forecast'

const CURRENT_FIELDS = [
  'temperature_2m',
  'relative_humidity_2m',
  'apparent_temperature',
  'is_day',
  'precipitation',
  'weather_code',
  'cloud_cover',
  'pressure_msl',
  'wind_speed_10m',
].join(',')

const DAILY_FIELDS = ['sunrise', 'sunset', 'uv_index_max'].join(',')

export type WeatherSnapshotInput = {
  temperatureC: number | null
  apparentTemperatureC: number | null
  weatherCode: number | null
  cloudCoverPct: number | null
  precipitationMm: number | null
  humidityPct: number | null
  pressureHpa: number | null
  windSpeedMs: number | null
  isDay: boolean | null
  uvIndexMax: number | null
  sunriseAt: Date | null
  sunsetAt: Date | null
  utcOffsetSeconds: number | null
}

const asNumber = (v: unknown): number | null =>
  typeof v === 'number' && Number.isFinite(v) ? v : null

const asInt = (v: unknown): number | null => {
  const n = asNumber(v)
  return n === null ? null : Math.round(n)
}

const asBoolFromInt = (v: unknown): boolean | null => {
  if (typeof v === 'boolean') return v
  if (typeof v === 'number') return v === 1
  return null
}

const asDate = (v: unknown): Date | null => {
  if (typeof v !== 'string' || v.length === 0) return null
  const d = new Date(v)
  return Number.isNaN(d.getTime()) ? null : d
}

const firstOrNull = <T>(arr: unknown, coerce: (v: unknown) => T | null): T | null => {
  if (!Array.isArray(arr) || arr.length === 0) return null
  return coerce(arr[0])
}

const toSnapshot = (json: Record<string, unknown>): WeatherSnapshotInput => {
  const current = (json.current ?? {}) as Record<string, unknown>
  const daily = (json.daily ?? {}) as Record<string, unknown>

  return {
    temperatureC: asNumber(current.temperature_2m),
    apparentTemperatureC: asNumber(current.apparent_temperature),
    weatherCode: asInt(current.weather_code),
    cloudCoverPct: asInt(current.cloud_cover),
    precipitationMm: asNumber(current.precipitation),
    humidityPct: asInt(current.relative_humidity_2m),
    pressureHpa: asNumber(current.pressure_msl),
    windSpeedMs: asNumber(current.wind_speed_10m),
    isDay: asBoolFromInt(current.is_day),
    uvIndexMax: firstOrNull(daily.uv_index_max, asNumber),
    sunriseAt: firstOrNull(daily.sunrise, asDate),
    sunsetAt: firstOrNull(daily.sunset, asDate),
    utcOffsetSeconds: asInt(json.utc_offset_seconds),
  }
}

type AttemptFailure =
  | { kind: 'status'; status: number }
  | { kind: 'error'; err: unknown }

type AttemptOutcome =
  | { ok: true; snapshot: WeatherSnapshotInput }
  | { ok: false; failure: AttemptFailure }

const isWorthRetrying = (failure: AttemptFailure): boolean => {
  if (failure.kind === 'error') return true
  return failure.status === TOO_MANY_REQUESTS || failure.status >= SERVER_ERROR_FLOOR
}

const logFailedAttempt = (
  failure: AttemptFailure,
  attempt: number,
  willRetry: boolean,
  log?: FastifyBaseLogger,
): void => {
  if (failure.kind === 'status') {
    log?.info(
      { event: 'weather.fetch.failed', status: failure.status, attempt, willRetry },
      'open-meteo non-2xx',
    )
    return
  }
  log?.info(
    { event: 'weather.fetch.failed', err: failure.err, attempt, willRetry },
    'open-meteo fetch failed',
  )
}

const waitBeforeRetry = (): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS))

const attemptSnapshotFetch = async (url: string): Promise<AttemptOutcome> => {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)

  try {
    const res = await fetch(url, { signal: controller.signal })
    if (!res.ok) return { ok: false, failure: { kind: 'status', status: res.status } }

    const json = (await res.json()) as Record<string, unknown>
    return { ok: true, snapshot: toSnapshot(json) }
  } catch (err) {
    return { ok: false, failure: { kind: 'error', err } }
  } finally {
    clearTimeout(timeout)
  }
}

export const fetchCurrentSnapshot = async (
  lat: number,
  lng: number,
  log?: FastifyBaseLogger,
): Promise<WeatherSnapshotInput | null> => {
  const url =
    `${ENDPOINT}?latitude=${lat}&longitude=${lng}` +
    `&current=${CURRENT_FIELDS}&daily=${DAILY_FIELDS}` +
    `&timezone=auto&forecast_days=1`

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    const outcome = await attemptSnapshotFetch(url)

    if (outcome.ok) {
      if (attempt > 1) {
        log?.info({ event: 'weather.fetch.recovered', attempt }, 'open-meteo recovered on retry')
      }
      return outcome.snapshot
    }

    const willRetry = attempt < MAX_ATTEMPTS && isWorthRetrying(outcome.failure)
    logFailedAttempt(outcome.failure, attempt, willRetry, log)
    if (!willRetry) return null

    await waitBeforeRetry()
  }

  return null
}
