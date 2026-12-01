import fixture from './weather-series.json'

export interface RealWeatherCity {
  id: string
  latitude: number
  longitude: number
  temperatureC: (number | null)[]
  apparentTemperatureC: (number | null)[]
  pressureHpa: (number | null)[]
  humidityPct: (number | null)[]
  cloudCoverPct: (number | null)[]
  windSpeedMs: (number | null)[]
  uvIndexMax: (number | null)[]
  precipitationMm: (number | null)[]
  weatherCode: (number | null)[]
  isDay: (number | null)[]
}

export interface RealWeatherFixture {
  source: string
  endpoints: string[]
  checkInHourLocal: number
  startDayKey: string
  dayCount: number
  cities: RealWeatherCity[]
}

export const REAL_WEATHER: RealWeatherFixture = fixture as RealWeatherFixture
