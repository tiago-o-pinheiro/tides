import type { RealWeatherFixture, RealWeatherCity } from './weather-series'

const ARCHIVE_ENDPOINT = 'https://archive-api.open-meteo.com/v1/archive'
const AIR_QUALITY_ENDPOINT = 'https://air-quality-api.open-meteo.com/v1/air-quality'

const START_DAY_KEY = '2023-01-01'
const END_DAY_KEY = '2024-12-31'

// Production reads the weather snapshot at the moment of the check-in, so the
// fixture samples one real hourly reading per day rather than a daily mean —
// a daily mean would smooth away exactly the day-to-day variance the engine
// correlates against.
const CHECK_IN_HOUR_LOCAL = 21

const CITIES: readonly { id: string; latitude: number; longitude: number }[] = [
  { id: 'barcelona', latitude: 41.3874, longitude: 2.1686 },
  { id: 'madrid', latitude: 40.4168, longitude: -3.7038 },
  { id: 'valencia', latitude: 39.4699, longitude: -0.3763 },
  { id: 'bilbao', latitude: 43.263, longitude: -2.935 },
  { id: 'lisbon', latitude: 38.7223, longitude: -9.1393 },
  { id: 'sao-paulo', latitude: -23.5505, longitude: -46.6333 },
  { id: 'rio-de-janeiro', latitude: -22.9068, longitude: -43.1729 },
  { id: 'porto-alegre', latitude: -30.0346, longitude: -51.2177 },
  { id: 'mexico-city', latitude: 19.4326, longitude: -99.1332 },
  { id: 'london', latitude: 51.5074, longitude: -0.1278 },
]

const HOURLY_FIELDS = [
  'temperature_2m',
  'apparent_temperature',
  'pressure_msl',
  'relative_humidity_2m',
  'cloud_cover',
  'wind_speed_10m',
  'precipitation',
  'weather_code',
  'is_day',
].join(',')

interface HourlyResponse {
  hourly: { time: string[] } & Record<string, (number | null)[] | string[]>
}

const dayKeysBetween = (startDayKey: string, endDayKey: string): string[] => {
  const keys: string[] = []
  const end = Date.parse(`${endDayKey}T00:00:00Z`)
  for (let t = Date.parse(`${startDayKey}T00:00:00Z`); t <= end; t += 86_400_000) {
    keys.push(new Date(t).toISOString().slice(0, 10))
  }
  return keys
}

const fetchJson = async (url: string): Promise<HourlyResponse> => {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${response.status} for ${url}`)
  return (await response.json()) as HourlyResponse
}

const round = (value: number | null, places: number): number | null => {
  if (value === null || !Number.isFinite(value)) return null
  const factor = 10 ** places
  return Math.round(value * factor) / factor
}

const readAtCheckInHour = (
  response: HourlyResponse,
  field: string,
  dayKeys: string[],
): (number | null)[] => {
  const values = response.hourly[field] as (number | null)[] | undefined
  const byDayKey = new Map<string, number | null>()
  const suffix = `T${String(CHECK_IN_HOUR_LOCAL).padStart(2, '0')}:00`
  response.hourly.time.forEach((stamp, index) => {
    if (!stamp.endsWith(suffix)) return
    byDayKey.set(stamp.slice(0, 10), values?.[index] ?? null)
  })
  return dayKeys.map((dayKey) => byDayKey.get(dayKey) ?? null)
}

const dailyMaxUvIndex = (response: HourlyResponse, dayKeys: string[]): (number | null)[] => {
  const values = response.hourly.uv_index as (number | null)[] | undefined
  const byDayKey = new Map<string, number>()
  response.hourly.time.forEach((stamp, index) => {
    const value = values?.[index]
    if (typeof value !== 'number' || !Number.isFinite(value)) return
    const dayKey = stamp.slice(0, 10)
    byDayKey.set(dayKey, Math.max(byDayKey.get(dayKey) ?? value, value))
  })
  return dayKeys.map((dayKey) => byDayKey.get(dayKey) ?? null)
}

const fetchCity = async (
  city: { id: string; latitude: number; longitude: number },
  dayKeys: string[],
): Promise<RealWeatherCity> => {
  const range = `start_date=${START_DAY_KEY}&end_date=${END_DAY_KEY}&timezone=auto`
  const coords = `latitude=${city.latitude}&longitude=${city.longitude}`
  const archive = await fetchJson(`${ARCHIVE_ENDPOINT}?${coords}&hourly=${HOURLY_FIELDS}&${range}`)
  const airQuality = await fetchJson(`${AIR_QUALITY_ENDPOINT}?${coords}&hourly=uv_index&${range}`)

  const at = (field: string, places: number): (number | null)[] =>
    readAtCheckInHour(archive, field, dayKeys).map((value) => round(value, places))

  return {
    id: city.id,
    latitude: city.latitude,
    longitude: city.longitude,
    temperatureC: at('temperature_2m', 1),
    apparentTemperatureC: at('apparent_temperature', 1),
    pressureHpa: at('pressure_msl', 1),
    humidityPct: at('relative_humidity_2m', 0),
    cloudCoverPct: at('cloud_cover', 0),
    windSpeedMs: at('wind_speed_10m', 1),
    uvIndexMax: dailyMaxUvIndex(airQuality, dayKeys).map((value) => round(value, 2)),
    precipitationMm: at('precipitation', 2),
    weatherCode: at('weather_code', 0),
    isDay: at('is_day', 0),
  }
}

const main = async (): Promise<void> => {
  const dayKeys = dayKeysBetween(START_DAY_KEY, END_DAY_KEY)
  const cities: RealWeatherCity[] = []
  for (const city of CITIES) cities.push(await fetchCity(city, dayKeys))

  const fixture: RealWeatherFixture = {
    source: 'Open-Meteo ERA5 archive (weather) + CAMS air-quality archive (uv_index)',
    endpoints: [ARCHIVE_ENDPOINT, AIR_QUALITY_ENDPOINT],
    checkInHourLocal: CHECK_IN_HOUR_LOCAL,
    startDayKey: START_DAY_KEY,
    dayCount: dayKeys.length,
    cities,
  }
  console.log(JSON.stringify(fixture))
}

void main()
