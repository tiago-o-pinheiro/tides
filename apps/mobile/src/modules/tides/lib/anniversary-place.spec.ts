import { describe, expect, it } from 'vitest'
import { snapToGrid } from '@tides/models'
import { ANNIVERSARY_SAME_CITY_TIEBREAK_KM, anniversaryPlaceOf, type CurrentPlace, type WrittenPlace } from './anniversary-place'

const WRITTEN_IN_LONDON: WrittenPlace = { label: 'London', latitude: 51.51, longitude: -0.13 }
const WRITTEN_IN_LISBOA: WrittenPlace = { label: 'Lisboa', latitude: 38.72, longitude: -9.14 }

const NOW_IN_BARCELONA: CurrentPlace = {
  locationLabel: 'Barcelona, Spain',
  locationLat: 41.3874,
  locationLng: 2.1686,
}

const NOW_IN_LISBON: CurrentPlace = {
  locationLabel: 'Lisbon, Portugal',
  locationLat: 38.7223,
  locationLng: -9.1393,
}

const snappedPlace = (label: string, latitude: number, longitude: number): WrittenPlace => ({
  label,
  latitude: snapToGrid(latitude),
  longitude: snapToGrid(longitude),
})

describe('[anniversaryPlaceOf]', () => {
  it('Given the tie-break, should be 5 km so two snapped points of one town still read as the same place', () => {
    expect(ANNIVERSARY_SAME_CITY_TIEBREAK_KM).toBe(5)
  })

  it('Given Lisboa and Lisbon whose grid-snapped coordinates sit 4 km apart, should stay silent', () => {
    expect(
      anniversaryPlaceOf(
        { label: 'Lisboa', latitude: 38.7, longitude: -9.12 },
        { locationLabel: 'Lisbon', locationLat: 38.7 + 0.036, locationLng: -9.12 },
      ),
    ).toBeNull()
  })

  it('Given Barcelona and Cornella both snapped to the grid, should still name Cornella', () => {
    expect(
      anniversaryPlaceOf(snappedPlace('Cornellà de Llobregat', 41.351, 2.088), {
        locationLabel: 'Barcelona, Spain',
        locationLat: snapToGrid(41.3874),
        locationLng: snapToGrid(2.1686),
      }),
    ).toEqual({ city: 'Cornellà de Llobregat', fitsFace: true })
  })

  it('Given an entry written in another city, should name that city', () => {
    expect(anniversaryPlaceOf(WRITTEN_IN_LONDON, NOW_IN_BARCELONA)).toEqual({
      city: 'London',
      fitsFace: true,
    })
  })

  it('Given the same city named another way by the geocoder, should stay silent because the coordinates agree', () => {
    expect(anniversaryPlaceOf(WRITTEN_IN_LISBOA, NOW_IN_LISBON)).toBeNull()
  })

  it('Given an entry written in Cornella while the profile is Barcelona, should name Cornella', () => {
    expect(
      anniversaryPlaceOf(
        { label: 'Cornellà de Llobregat', latitude: 41.351, longitude: 2.088 },
        NOW_IN_BARCELONA,
      ),
    ).toEqual({ city: 'Cornellà de Llobregat', fitsFace: true })
  })

  it('Given Lisboa and Lisbon with different coordinates beyond the tie-break, should name the written city', () => {
    expect(
      anniversaryPlaceOf(WRITTEN_IN_LISBOA, { ...NOW_IN_LISBON, locationLat: 38.9, locationLng: -9.14 }),
    ).toEqual({ city: 'Lisboa', fitsFace: true })
  })

  it('Given a profile with a typed place but no coordinates, should compare the city names, ignoring case and accents', () => {
    expect(
      anniversaryPlaceOf(
        { label: 'Sao Paulo', latitude: -23.55, longitude: -46.63 },
        { locationLabel: 'São Paulo, Brasil', locationLat: null, locationLng: null },
      ),
    ).toBeNull()
    expect(
      anniversaryPlaceOf(WRITTEN_IN_LONDON, {
        locationLabel: 'Porto',
        locationLat: null,
        locationLng: null,
      }),
    ).toEqual({ city: 'London', fitsFace: true })
  })

  it('Given an entry written before places were kept, should say nothing', () => {
    expect(anniversaryPlaceOf(undefined, NOW_IN_BARCELONA)).toBeNull()
  })

  it('Given no current place to compare with, should say nothing rather than name every city', () => {
    expect(anniversaryPlaceOf(WRITTEN_IN_LONDON, null)).toBeNull()
    expect(anniversaryPlaceOf(WRITTEN_IN_LONDON, { locationLabel: null })).toBeNull()
  })

  it('Given a city longer than twenty-five characters, should still name it but keep it off the face', () => {
    expect(
      anniversaryPlaceOf(
        { label: 'San Cristóbal de La Laguna', latitude: 28.49, longitude: -16.32 },
        NOW_IN_BARCELONA,
      ),
    ).toEqual({ city: 'San Cristóbal de La Laguna', fitsFace: false })
  })

  it('Given a city of exactly twenty-five characters, should keep it on the face', () => {
    expect(
      anniversaryPlaceOf(
        { label: "L'Hospitalet de Llobregat", latitude: 41.36, longitude: 2.1 },
        NOW_IN_LISBON,
      )?.fitsFace,
    ).toBe(true)
  })
})
