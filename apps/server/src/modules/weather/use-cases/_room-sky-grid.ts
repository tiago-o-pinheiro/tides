import { weatherFamily, type WeatherFamily } from '@tides/astro'
import { type Models } from '@tides/models'
import {
  CELL_DEGREES,
  CLEAR_CLOUD_COVER_PCT,
} from '../../../services/weather/room-sky.config'

export type RoomSkyCell = {
  latCell: number
  lngCell: number
}

export type RoomSkyCoordinate = {
  lat: number
  lng: number
}

// `scattered` describes the room, never a cell: no single place is under many
// skies at once.
export type RoomSkyCellCondition = Exclude<Models.RoomSkyCondition, 'scattered'>

export const roomSkyCellCentre = (cell: RoomSkyCell): RoomSkyCoordinate => ({
  lat: (cell.latCell + 0.5) * CELL_DEGREES,
  lng: (cell.lngCell + 0.5) * CELL_DEGREES,
})

// Exhaustive over `@tides/astro`'s union on purpose: if that package ever gains
// or renames a family — `packages/patterns` already calls 95/96/99 `thunder`
// where astro calls it `storm` — this record stops compiling instead of
// silently dropping those cells out of the room.
const CONDITION_BY_FAMILY: Record<WeatherFamily, RoomSkyCellCondition> = {
  clear: 'clear',
  cloud: 'cloud',
  fog: 'mist',
  rain: 'rain',
  snow: 'snow',
  storm: 'rain',
}

export const roomSkyCellCondition = (
  weatherCode: number | null,
  cloudCoverPct: number | null,
): RoomSkyCellCondition | null => {
  const family = weatherFamily(weatherCode)
  if (family === null) return null

  const condition = CONDITION_BY_FAMILY[family]
  if (condition !== 'clear') return condition

  return cloudCoverPct !== null && cloudCoverPct < CLEAR_CLOUD_COVER_PCT
    ? 'clear'
    : 'cloud'
}
