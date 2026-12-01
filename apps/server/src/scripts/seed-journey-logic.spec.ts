import { describe, it, expect } from 'vitest'
import { spearman } from '@tides/patterns'
import { Models } from '@tides/models'
import { DESCRIPTORS, REFLECTIONS } from './seed-journey-content'
import { buildJourneyDay, buildJourneyDays, type JourneyDay } from './seed-journey-logic'

const { MOOD_INTENSITY } = Models

const YEAR_OF_DAY_KEYS = (() => {
  const keys: string[] = []
  const day = new Date(Date.UTC(2025, 8, 1))
  for (let offset = 0; offset < 366; offset += 1) {
    keys.push(day.toISOString().slice(0, 10))
    day.setUTCDate(day.getUTCDate() + 1)
  }
  return keys
})()

const yearFor = (userId: string, locale: 'en' | 'es' | 'pt-br' = 'en'): JourneyDay[] =>
  buildJourneyDays(userId, YEAR_OF_DAY_KEYS, locale)

describe('[buildJourneyDays]', () => {
  it('Given a year of days, should not rank-correlate the mood slot with the intensity', () => {
    for (const userId of ['user-a', 'user-b', 'ffff-1234']) {
      const days = yearFor(userId)
      const rho = spearman(
        days.map((day) => day.moodSlot),
        days.map((day) => day.intensity),
      )
      expect(rho).not.toBeNull()
      expect(Math.abs(rho as number)).toBeLessThan(0.25)
    }
  })

  it('Given a year of days, should place the heaviest intensity across several slots rather than one', () => {
    const days = yearFor('user-a')
    const heaviest = days.filter((day) => day.intensity === MOOD_INTENSITY.turbulent)
    expect(heaviest.length).toBeGreaterThan(0)
    const slots = new Set(heaviest.map((day) => day.moodSlot))
    expect(slots.size).toBeGreaterThanOrEqual(3)
  })

  it('Given a year of days, should emit slot 0 and every other slot', () => {
    const slots = new Set(yearFor('user-a').map((day) => day.moodSlot))
    expect([...slots].sort()).toEqual([0, 1, 2, 3, 4])
  })

  it('Given a year of days, should leave the middle slot dominant', () => {
    const counts = [0, 0, 0, 0, 0]
    for (const day of yearFor('user-a')) counts[day.moodSlot] = (counts[day.moodSlot] ?? 0) + 1
    expect(counts.indexOf(Math.max(...counts))).toBe(2)
  })

  it('Given the same user and days, should generate an identical field twice', () => {
    expect(yearFor('user-a')).toEqual(yearFor('user-a'))
  })

  it('Given a different user, should generate a different field', () => {
    expect(yearFor('user-a')).not.toEqual(yearFor('user-b'))
  })

  it('Given a longer run, should generate the same days as a shorter one for the days they share', () => {
    const short = buildJourneyDays('user-a', YEAR_OF_DAY_KEYS.slice(0, 30), 'en')
    const long = yearFor('user-a')
    expect(short).toEqual(long.filter((day) => YEAR_OF_DAY_KEYS.slice(0, 30).includes(day.localDayKey)))
  })

  it('Given a year of days, should leave gaps rather than write every day', () => {
    const days = yearFor('user-a')
    expect(days.length).toBeGreaterThan(YEAR_OF_DAY_KEYS.length * 0.4)
    expect(days.length).toBeLessThan(YEAR_OF_DAY_KEYS.length * 0.8)
  })
})

describe('[buildJourneyDay]', () => {
  it('Given a station, should keep the intensity, descriptor and reflection the seed content pairs with it', () => {
    for (const day of yearFor('user-a')) {
      expect(day.intensity).toBe(MOOD_INTENSITY[day.station])
      expect(day.descriptor).toBe(DESCRIPTORS.en[day.station])
      expect(REFLECTIONS.en[day.station]).toContain(day.reflection)
    }
  })

  it('Given a locale, should write that locale content', () => {
    const days = yearFor('pt-br', 'pt-br')
    expect(days.length).toBeGreaterThan(0)
    for (const day of days) {
      expect(day.descriptor).toBe(DESCRIPTORS['pt-br'][day.station])
      expect(REFLECTIONS['pt-br'][day.station]).toContain(day.reflection)
    }
  })

  it('Given a day key, should capture in the evening of that same day', () => {
    for (const day of yearFor('user-a')) {
      expect(day.capturedAt.toISOString().slice(0, 10)).toBe(day.localDayKey)
      const hour = day.capturedAt.getUTCHours()
      expect(hour).toBeGreaterThanOrEqual(18)
      expect(hour).toBeLessThanOrEqual(22)
    }
  })

  it('Given a day, should build weather inside the ranges the app stores', () => {
    for (const { weather } of yearFor('user-a')) {
      expect(weather.cloudCoverPct).toBeGreaterThanOrEqual(0)
      expect(weather.cloudCoverPct).toBeLessThanOrEqual(100)
      expect(weather.humidityPct).toBeGreaterThanOrEqual(35)
      expect(weather.humidityPct).toBeLessThanOrEqual(95)
      expect(weather.pressureHpa).toBeGreaterThanOrEqual(995)
      expect(weather.pressureHpa).toBeLessThanOrEqual(1030)
      expect(weather.precipitationMm).toBeGreaterThanOrEqual(0)
      if (weather.cloudCoverPct <= 60) expect(weather.precipitationMm).toBe(0)
    }
  })

  it('Given a gap day, should return null rather than an empty entry', () => {
    const gapDay = YEAR_OF_DAY_KEYS.find(
      (localDayKey) => buildJourneyDay('user-a', localDayKey, 'en') === null,
    )
    expect(gapDay).toBeDefined()
    expect(buildJourneyDay('user-a', gapDay as string, 'en')).toBeNull()
  })
})
