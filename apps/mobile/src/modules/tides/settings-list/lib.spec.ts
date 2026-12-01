import { describe, expect, it } from 'vitest'
import { Models } from '@tides/models'
import {
  astrologyEnabledOf,
  birthPlaceInitial,
  formatBirthDateDisplay,
  hasAnyBirthData,
  isBirthDateLocked,
  isBirthPlaceLocked,
  liveLocationInitial,
  reflectionLensOf,
  resolveSupportRegion,
  splitPlaceLabel,
} from './lib'

describe('[reflectionLensOf]', () => {
  it.each(Models.REFLECTION_LENSES)('Given a user on %s, should pass it through unchanged', (lens) => {
    expect(reflectionLensOf({ reflectionLens: lens })).toBe(lens)
  })

  it.each([null, undefined])('Given %j, should default to gestalt', (user) => {
    expect(reflectionLensOf(user)).toBe('gestalt')
  })

  it('Given a stale-cache user with no reflectionLens field, should default to gestalt', () => {
    expect(reflectionLensOf({} as { reflectionLens: Models.ReflectionLens })).toBe('gestalt')
  })

  it("Given an unsanctioned stored value ('jungian'), should default to gestalt", () => {
    expect(
      reflectionLensOf({ reflectionLens: 'jungian' as Models.ReflectionLens }),
    ).toBe('gestalt')
  })
})

describe('[formatBirthDateDisplay]', () => {
  it('Given a null date, should return an empty string', () => {
    expect(formatBirthDateDisplay(null, 'en')).toBe('')
  })

  it('Given an ISO date, should render a locale-formatted day/month/year', () => {
    expect(formatBirthDateDisplay('1992-03-14', 'en')).toBe('14 Mar 1992')
  })
})

describe('[isBirthDateLocked]', () => {
  it('Given no birth date, should not be locked', () => {
    expect(isBirthDateLocked({ birthDate: null })).toBe(false)
  })

  it('Given a birth date, should be locked', () => {
    expect(isBirthDateLocked({ birthDate: '1992-03-14' })).toBe(true)
  })
})

describe('[astrologyEnabledOf]', () => {
  it('Given no user, should default to off', () => {
    expect(astrologyEnabledOf(null)).toBe(false)
  })

  it('Given a user with no astrologyEnabled field, should default to off', () => {
    expect(astrologyEnabledOf(undefined)).toBe(false)
  })

  it('Given a user with the layer off, should be off', () => {
    expect(astrologyEnabledOf({ astrologyEnabled: false })).toBe(false)
  })
})

describe('[hasAnyBirthData]', () => {
  it.each([null, undefined, {}])('Given no birth fields in %j, should be false', (user) => {
    expect(hasAnyBirthData(user)).toBe(false)
  })

  it.each([
    { birthDate: '1990-01-01' },
    { birthTime: '00:00' },
    { birthPlace: 'Null Island' },
    { birthPlaceLat: 0 },
    { birthPlaceLng: 0 },
  ])('Given any persisted birth datum in %j, should be true', (user) => {
    expect(hasAnyBirthData(user)).toBe(true)
  })
})

describe('[isBirthPlaceLocked]', () => {
  it('Given no birth place, should not be locked', () => {
    expect(isBirthPlaceLocked({ birthPlace: null })).toBe(false)
  })

  it('Given an empty birth place, should not be locked', () => {
    expect(isBirthPlaceLocked({ birthPlace: '' })).toBe(false)
  })

  it('Given a birth place, should be locked', () => {
    expect(
      isBirthPlaceLocked({
        birthPlace: 'Barcelona, Spain',
        birthPlaceLat: 41.38,
        birthPlaceLng: 2.17,
      }),
    ).toBe(true)
  })
})

describe('[splitPlaceLabel]', () => {
  it('Given "Barcelona, Spain", should split city and country', () => {
    expect(splitPlaceLabel('Barcelona, Spain')).toEqual({ city: 'Barcelona', country: 'Spain' })
  })

  it('Given a label with no comma, should treat it all as city', () => {
    expect(splitPlaceLabel('Barcelona')).toEqual({ city: 'Barcelona', country: '' })
  })
})

describe('[liveLocationInitial]', () => {
  it('Given a null label, should return null', () => {
    expect(liveLocationInitial(null, 41.38, 2.17)).toBeNull()
  })

  it('Given a label and coordinates, should split the label into a place', () => {
    expect(liveLocationInitial('Barcelona, Spain', 41.38, 2.17)).toEqual({
      city: 'Barcelona',
      country: 'Spain',
      lat: 41.38,
      lng: 2.17,
    })
  })
})

describe('[birthPlaceInitial]', () => {
  it('Given missing coordinates, should return null', () => {
    expect(birthPlaceInitial('Rio de Janeiro, Brazil', null, null)).toBeNull()
  })

  it('Given a label and coordinates, should split the label into a place', () => {
    expect(birthPlaceInitial('Rio de Janeiro, Brazil', -22.9, -43.2)).toEqual({
      city: 'Rio de Janeiro',
      country: 'Brazil',
      lat: -22.9,
      lng: -43.2,
    })
  })
})

describe('[resolveSupportRegion]', () => {
  it('Should return the find-a-helpline URL', () => {
    expect(resolveSupportRegion()).toBe('https://findahelpline.com')
  })
})
