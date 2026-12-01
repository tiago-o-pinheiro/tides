import { cityOf, distanceKm, sameCityName, type PlaceCoords } from './place-label'

export const ANNIVERSARY_FACE_MAX_CITY_LENGTH = 25

export const ANNIVERSARY_SAME_CITY_TIEBREAK_KM = 5

export type WrittenPlace = PlaceCoords & { label: string }

export type CurrentPlace = {
  locationLabel?: string | null
  locationLat?: number | null
  locationLng?: number | null
}

export type AnniversaryPlace = {
  city: string
  fitsFace: boolean
}

const isCurrentPlace = (written: WrittenPlace, current: CurrentPlace, currentCity: string): boolean => {
  if (sameCityName(cityOf(written.label), currentCity)) return true
  const { locationLat, locationLng } = current
  if (locationLat == null || locationLng == null) return false
  return (
    distanceKm(written, { latitude: locationLat, longitude: locationLng }) <=
    ANNIVERSARY_SAME_CITY_TIEBREAK_KM
  )
}

export const anniversaryPlaceOf = (
  written: WrittenPlace | undefined,
  current: CurrentPlace | null,
): AnniversaryPlace | null => {
  if (written === undefined || current === null) return null
  const city = cityOf(written.label)
  const currentCity = cityOf(current.locationLabel ?? '')
  if (city.length === 0 || currentCity.length === 0) return null
  if (isCurrentPlace(written, current, currentCity)) return null
  return { city, fitsFace: city.length <= ANNIVERSARY_FACE_MAX_CITY_LENGTH }
}
