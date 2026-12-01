import { snapToGrid, type Models } from '@tides/models'
import { boundedWeatherCoords, isFinalLiveAnchor, type WeatherAnchorCoords } from './_weather-anchor'

type WrittenWhereInput = {
  weatherFixAgeMs?: number | undefined
  lightBucket?: Models.SunLightBucket | undefined
  placeLabel?: string | undefined
}

export type WrittenWhereFields = {
  lightBucket?: Models.SunLightBucket
  placeLabel?: string
  placeLat?: number
  placeLng?: number
}

export const writtenWhereFields = (
  coords: WeatherAnchorCoords | null,
  input: WrittenWhereInput,
): WrittenWhereFields => {
  if (coords === null || !isFinalLiveAnchor(coords, input.weatherFixAgeMs)) return {}
  const placeLabel = input.placeLabel?.trim() ?? ''
  return {
    ...(input.lightBucket !== undefined ? { lightBucket: input.lightBucket } : {}),
    ...(placeLabel.length > 0
      ? {
          placeLabel,
          placeLat: snapToGrid(coords.lat),
          placeLng: snapToGrid(coords.lng),
        }
      : {}),
  }
}

export const boundedPlaceCompletion = (input: {
  placeLabel?: string | undefined
  placeLat?: number | undefined
  placeLng?: number | undefined
}): { placeLabel: string; placeLat: number; placeLng: number } | null => {
  const placeLabel = input.placeLabel?.trim() ?? ''
  const coords = boundedWeatherCoords(input.placeLat, input.placeLng)
  if (placeLabel.length === 0 || coords === null) return null
  return {
    placeLabel,
    placeLat: snapToGrid(coords.lat),
    placeLng: snapToGrid(coords.lng),
  }
}
