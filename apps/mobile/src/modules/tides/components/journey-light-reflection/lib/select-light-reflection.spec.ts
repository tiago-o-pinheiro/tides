import { describe, expect, it } from 'vitest'
import { type Models } from '@tides/models'
import {
  type LightMoon,
  type LightReflectionEntry,
  type LightReflectionState,
  localDateString,
  selectLightReflection,
} from './select-light-reflection'

const NOW = new Date(2026, 2, 15, 12, 0, 0)
const DAY_MS = 86_400_000

const dateDaysAgo = (days: number): Date =>
  new Date(NOW.getTime() - days * DAY_MS)

const isoDaysAgo = (days: number): string => dateDaysAgo(days).toISOString()

const NEUTRAL_MOON: LightMoon = {
  phase: 'waxingCrescent',
  illumination: 0.2,
  waxing: true,
}

const FULL_MOON: LightMoon = { phase: 'full', illumination: 1, waxing: false }
const NEW_MOON: LightMoon = { phase: 'new', illumination: 0, waxing: true }

const emptyWeather = (): Models.WeatherSnapshot => ({
  temperatureC: null,
  apparentTemperatureC: null,
  weatherCode: null,
  cloudCoverPct: null,
  precipitationMm: null,
  humidityPct: null,
  pressureHpa: null,
  windSpeedMs: null,
  isDay: null,
  uvIndexMax: null,
  sunriseAt: null,
  sunsetAt: null,
})

const rainyWeather = (): Models.WeatherSnapshot => ({
  ...emptyWeather(),
  precipitationMm: 4,
  cloudCoverPct: 95,
})

let entrySequence = 0
const nextEntryId = (): string => `entry-${++entrySequence}`

const entry = (
  daysAgoValue: number,
  moodSlot: number | null,
  weather: Models.WeatherSnapshot | null = null,
): LightReflectionEntry => ({
  id: nextEntryId(),
  capturedAt: isoDaysAgo(daysAgoValue),
  intensity: 3,
  moodSlot,
  weather,
})

const preferRecap: LightReflectionState = {
  localDate: '2026-03-14',
  category: 'invite',
  key: 'journey.light.recap.calmer-range',
}

const preferInvite: LightReflectionState = {
  localDate: '2026-03-14',
  category: 'recap',
  key: 'journey.light.recap.calmer-range',
}

const runRecap = (entries: LightReflectionEntry[]) =>
  selectLightReflection({
    entries,
    moon: NEUTRAL_MOON,
    now: NOW,
    lastShown: preferRecap,
  })

describe('[selectLightReflection] the one-per-day lock', () => {
  it('Given lastShown is today, should return the locked reflection without persisting', () => {
    const lastShown: LightReflectionState = {
      localDate: localDateString(NOW),
      category: 'recap',
      key: 'journey.light.recap.heaviest-day',
      weekdayIndex: 2,
    }
    const result = selectLightReflection({
      entries: [entry(1, 4)],
      moon: FULL_MOON,
      now: NOW,
      lastShown,
    })
    expect(result.shouldPersist).toBe(false)
    expect(result.reflection).toEqual({
      category: 'recap',
      key: 'journey.light.recap.heaviest-day',
      weekdayIndex: 2,
    })
  })
})

describe('[selectLightReflection] category rotation', () => {
  it('Given no lastShown, should prefer invite first for a near-new user', () => {
    const result = selectLightReflection({
      entries: [entry(0, 2)],
      moon: FULL_MOON,
      now: NOW,
      lastShown: null,
    })
    expect(result.reflection?.category).toBe('invite')
    expect(result.reflection?.key).toBe('journey.light.invite.moon-full')
    expect(result.shouldPersist).toBe(true)
  })

  it('Given yesterday was a recap, should prefer invite today', () => {
    const result = selectLightReflection({
      entries: [entry(0, 2)],
      moon: FULL_MOON,
      now: NOW,
      lastShown: preferInvite,
    })
    expect(result.reflection?.category).toBe('invite')
  })

  it('Given yesterday was an invite, should prefer recap today', () => {
    const entries = [
      entry(1, 4),
      entry(2, 1),
      entry(3, 1),
      entry(4, 2),
      entry(5, 0),
    ]
    const result = selectLightReflection({
      entries,
      moon: FULL_MOON,
      now: NOW,
      lastShown: preferRecap,
    })
    expect(result.reflection?.category).toBe('recap')
  })

  it('Given the preferred category yields nothing, should fall through to the other', () => {
    const result = selectLightReflection({
      entries: [entry(1, 2), entry(2, 2)],
      moon: FULL_MOON,
      now: NOW,
      lastShown: preferRecap,
    })
    expect(result.reflection?.category).toBe('invite')
    expect(result.reflection?.key).toBe('journey.light.invite.moon-full')
  })
})

describe('[selectLightReflection] recap eligibility gates', () => {
  it('Given fewer than five in-window entries, should not build a recap', () => {
    const result = selectLightReflection({
      entries: [entry(1, 4), entry(2, 1), entry(3, 1)],
      moon: NEUTRAL_MOON,
      now: NOW,
      lastShown: preferRecap,
    })
    expect(result.reflection?.category).not.toBe('recap')
  })

  it('Given the newest entry is older than a week, should stay silent on recaps (gap silence)', () => {
    const entries = [
      entry(10, 4),
      entry(12, 1),
      entry(14, 1),
      entry(16, 2),
      entry(18, 0),
    ]
    const result = selectLightReflection({
      entries,
      moon: NEUTRAL_MOON,
      now: NOW,
      lastShown: preferRecap,
    })
    expect(result.reflection?.category).not.toBe('recap')
  })
})

describe('[selectLightReflection] recap facts', () => {
  it('Given one clearly heaviest day this week, should surface heaviest-day with its weekday', () => {
    const heaviest = entry(1, 4)
    const result = runRecap([
      heaviest,
      entry(2, 1),
      entry(3, 1),
      entry(4, 2),
      entry(5, 0),
    ])
    expect(result.reflection?.key).toBe('journey.light.recap.heaviest-day')
    expect(result.reflection?.weekdayIndex).toBe(
      new Date(heaviest.capturedAt).getDay(),
    )
  })

  it('Given one clearly lightest day and no heavy day, should surface lightest-day', () => {
    const lightest = entry(1, 0)
    const result = runRecap([
      lightest,
      entry(2, 2),
      entry(3, 2),
      entry(4, 2),
      entry(5, 2),
    ])
    expect(result.reflection?.key).toBe('journey.light.recap.lightest-day')
    expect(result.reflection?.weekdayIndex).toBe(
      new Date(lightest.capturedAt).getDay(),
    )
  })

  it('Given a low-variance window, should surface steadiest-stretch', () => {
    const result = runRecap([
      entry(1, 1),
      entry(2, 1),
      entry(3, 2),
      entry(4, 2),
      entry(5, 1),
    ])
    expect(result.reflection?.key).toBe('journey.light.recap.steadiest-stretch')
  })

  it('Given a wide-swing week, should surface varied-week', () => {
    const result = runRecap([
      entry(1, 0),
      entry(2, 4),
      entry(3, 0),
      entry(4, 4),
      entry(5, 2),
    ])
    expect(result.reflection?.key).toBe('journey.light.recap.varied-week')
  })

  it('Given a sustained heavier fortnight, should surface carrying-more', () => {
    const result = runRecap([
      entry(1, 3),
      entry(2, 3),
      entry(3, 3),
      entry(8, 3),
      entry(10, 4),
      entry(16, 0),
      entry(19, 1),
      entry(22, 0),
      entry(25, 1),
    ])
    expect(result.reflection?.key).toBe('journey.light.recap.carrying-more')
  })

  describe('when the matching conclusion stands the carrying-more recap back', () => {
    const CARRYING_MORE_ENTRIES = (): LightReflectionEntry[] => [
      entry(1, 3),
      entry(2, 3),
      entry(3, 3),
      entry(8, 3),
      entry(10, 4),
      entry(16, 0),
      entry(19, 1),
      entry(22, 0),
      entry(25, 1),
    ]

    it('Given the flag, should skip carrying-more and fall through to the next recap', () => {
      const result = selectLightReflection({
        entries: CARRYING_MORE_ENTRIES(),
        moon: NEUTRAL_MOON,
        now: NOW,
        lastShown: preferRecap,
        carryingMoreStandsBack: true,
      })

      expect(result.reflection).toBeNull()
    })

    it('Given the flag is false, should surface carrying-more exactly as before', () => {
      const result = selectLightReflection({
        entries: CARRYING_MORE_ENTRIES(),
        moon: NEUTRAL_MOON,
        now: NOW,
        lastShown: preferRecap,
        carryingMoreStandsBack: false,
      })

      expect(result.reflection?.key).toBe('journey.light.recap.carrying-more')
    })

    it('Given carrying-more was already shown today and the flag arrives, should lift it and choose again', () => {
      const shownToday: LightReflectionState = {
        localDate: '2026-03-15',
        category: 'recap',
        key: 'journey.light.recap.carrying-more',
      }

      const result = selectLightReflection({
        entries: CARRYING_MORE_ENTRIES(),
        moon: NEUTRAL_MOON,
        now: NOW,
        lastShown: shownToday,
        carryingMoreStandsBack: true,
      })

      expect(result.reflection).toBeNull()
      expect(result.shouldPersist).toBe(false)
    })

    it('Given another reflection was locked in today, should leave it alone when the flag arrives', () => {
      const shownToday: LightReflectionState = {
        localDate: '2026-03-15',
        category: 'recap',
        key: 'journey.light.recap.calmer-range',
      }

      const result = selectLightReflection({
        entries: CARRYING_MORE_ENTRIES(),
        moon: NEUTRAL_MOON,
        now: NOW,
        lastShown: shownToday,
        carryingMoreStandsBack: true,
      })

      expect(result.reflection?.key).toBe('journey.light.recap.calmer-range')
      expect(result.shouldPersist).toBe(false)
    })
  })

  it('Given only three heavier days against three lighter ones, should not surface carrying-more', () => {
    const result = runRecap([
      entry(1, 3),
      entry(2, 3),
      entry(3, 3),
      entry(20, 0),
      entry(22, 0),
      entry(24, 1),
    ])
    expect(result.reflection).toBeNull()
  })

  it('Given an older heavier week and a lighter latest week, should not surface carrying-more', () => {
    const result = runRecap([
      entry(1, 1),
      entry(2, 1),
      entry(3, 1),
      entry(8, 4),
      entry(9, 4),
      entry(10, 4),
      entry(11, 4),
      entry(12, 3),
      entry(16, 0),
      entry(19, 1),
      entry(22, 0),
      entry(25, 1),
    ])
    expect(result.reflection?.key).toBe('journey.light.recap.calmer-range')
  })

  it('Given a calm majority without other facts, should surface calmer-range', () => {
    const result = runRecap([
      entry(1, 0),
      entry(2, 1),
      entry(3, 1),
      entry(4, 2),
      entry(5, 0),
      entry(6, 1),
    ])
    expect(result.reflection?.key).toBe('journey.light.recap.calmer-range')
  })

  it('Given a present user with no distinct pattern, should say nothing instead of counting visits', () => {
    const result = runRecap([
      entry(1, 0),
      entry(2, 0),
      entry(3, 2),
      entry(4, 2),
      entry(5, 2),
    ])
    expect(result.reflection).toBeNull()
    expect(result.shouldPersist).toBe(false)
  })

  it('Given a retired returning recap persisted for today, should not show it', () => {
    const result = selectLightReflection({
      entries: [entry(1, 0), entry(2, 0), entry(3, 2), entry(4, 2), entry(5, 2)],
      moon: NEUTRAL_MOON,
      now: NOW,
      lastShown: {
        localDate: '2026-03-15',
        category: 'recap',
        key: 'journey.light.recap.returning' as LightReflectionState['key'],
      },
    })
    expect(result.reflection).toBeNull()
  })

  it('Given an entry from exactly 7 days ago sharing today\'s weekday, should not surface it as heaviest-day (calendar-week boundary, not a rolling 7-day window)', () => {
    const result = runRecap([
      entry(7, 4),
      entry(1, 2),
      entry(2, 2),
      entry(3, 2),
      entry(4, 2),
      entry(5, 2),
    ])
    expect(result.reflection?.key).not.toBe('journey.light.recap.heaviest-day')
    expect(result.reflection?.key).not.toBe('journey.light.recap.lightest-day')
    expect(result.reflection?.key).not.toBe('journey.light.recap.varied-week')
  })

  it('Given an entry earlier in the current calendar week (Monday, with today Wednesday), should still surface heaviest-day with that weekday', () => {
    const wednesday = new Date(2026, 2, 11, 12, 0, 0)
    const monday = new Date(wednesday.getTime() - 2 * DAY_MS)
    const entryOn = (daysAgoValue: number, moodSlot: number | null): LightReflectionEntry => ({
      id: nextEntryId(),
      capturedAt: new Date(wednesday.getTime() - daysAgoValue * DAY_MS).toISOString(),
      intensity: 3,
      moodSlot,
      weather: null,
    })
    const result = selectLightReflection({
      entries: [
        entryOn(2, 4),
        entryOn(1, 1),
        entryOn(0, 1),
        entryOn(10, 0),
        entryOn(15, 0),
      ],
      moon: NEUTRAL_MOON,
      now: wednesday,
      lastShown: preferRecap,
    })
    expect(result.reflection?.key).toBe('journey.light.recap.heaviest-day')
    expect(result.reflection?.weekdayIndex).toBe(monday.getDay())
  })
})

describe('[selectLightReflection] today as the week extreme', () => {
  it('Given today\'s check-in is the clear heaviest of the week, should return heaviest-today with no weekdayIndex', () => {
    const result = runRecap([
      entry(0, 4),
      entry(1, 1),
      entry(2, 1),
      entry(3, 2),
      entry(4, 0),
    ])
    expect(result.reflection?.key).toBe('journey.light.recap.heaviest-today')
    expect(result.reflection?.weekdayIndex).toBeUndefined()
  })

  it('Given the heaviest check-in was earlier this week, should still return heaviest-day with its weekday', () => {
    const heaviest = entry(2, 4)
    const result = runRecap([heaviest, entry(0, 1), entry(1, 1), entry(3, 2), entry(4, 0)])
    expect(result.reflection?.key).toBe('journey.light.recap.heaviest-day')
    expect(result.reflection?.weekdayIndex).toBe(new Date(heaviest.capturedAt).getDay())
  })

  it('Given today\'s check-in is the clear lightest of the week, should return lightest-today with no weekdayIndex', () => {
    const result = runRecap([
      entry(0, 0),
      entry(1, 2),
      entry(2, 2),
      entry(3, 2),
      entry(4, 2),
    ])
    expect(result.reflection?.key).toBe('journey.light.recap.lightest-today')
    expect(result.reflection?.weekdayIndex).toBeUndefined()
  })

  it('Given the lightest check-in was earlier this week, should still return lightest-day with its weekday', () => {
    const lightest = entry(2, 0)
    const result = runRecap([lightest, entry(0, 2), entry(1, 2), entry(3, 2), entry(4, 2)])
    expect(result.reflection?.key).toBe('journey.light.recap.lightest-day')
    expect(result.reflection?.weekdayIndex).toBe(new Date(lightest.capturedAt).getDay())
  })

  it('Given the heaviest check-in was yesterday evening and now is just after local midnight, should use the weekday key, not today', () => {
    const justAfterMidnight = new Date(2026, 2, 12, 0, 5, 0)
    const entryAt = (at: Date, moodSlot: number): LightReflectionEntry => ({
      id: nextEntryId(),
      capturedAt: at.toISOString(),
      intensity: 3,
      moodSlot,
      weather: null,
    })
    const yesterdayEvening = new Date(2026, 2, 11, 22, 30, 0)
    const result = selectLightReflection({
      entries: [
        entryAt(yesterdayEvening, 4),
        entryAt(new Date(2026, 2, 10, 12, 0, 0), 1),
        entryAt(new Date(2026, 2, 9, 12, 0, 0), 1),
        entryAt(new Date(2026, 2, 8, 12, 0, 0), 2),
        entryAt(new Date(2026, 2, 7, 12, 0, 0), 0),
      ],
      moon: NEUTRAL_MOON,
      now: justAfterMidnight,
      lastShown: preferRecap,
    })
    expect(result.reflection?.key).toBe('journey.light.recap.heaviest-day')
    expect(result.reflection?.weekdayIndex).toBe(yesterdayEvening.getDay())
  })
})

describe('[selectLightReflection] environmental invitations', () => {
  const runInvite = (entries: LightReflectionEntry[], moon: LightMoon, now = NOW) =>
    selectLightReflection({
      entries,
      moon,
      now,
      lastShown: preferInvite,
    })

  it('Given a full moon, should surface moon-full', () => {
    const result = runInvite([entry(0, 2)], FULL_MOON)
    expect(result.reflection?.key).toBe('journey.light.invite.moon-full')
  })

  it('Given a new moon, should surface moon-new', () => {
    const result = runInvite([entry(0, 2)], NEW_MOON)
    expect(result.reflection?.key).toBe('journey.light.invite.moon-new')
  })

  it('Given the canonical phase is full but illumination reads mid-range, should still surface moon-full', () => {
    const result = runInvite([entry(0, 2)], { phase: 'full', illumination: 0.85, waxing: false })
    expect(result.reflection?.key).toBe('journey.light.invite.moon-full')
  })

  it('Given the canonical phase is new but illumination reads mid-range, should still surface moon-new', () => {
    const result = runInvite([entry(0, 2)], { phase: 'new', illumination: 0.06, waxing: true })
    expect(result.reflection?.key).toBe('journey.light.invite.moon-new')
  })

  it('Given illumination reads near-extreme but the canonical phase is a gibbous, should not surface a lunation invite', () => {
    const result = runInvite([entry(0, 2)], { phase: 'waxingGibbous', illumination: 0.97, waxing: true })
    expect(result.reflection?.key).not.toBe('journey.light.invite.moon-full')
  })

  it('Given at least three of the last five days rainy, should surface rain-run', () => {
    const entries = [
      entry(0, 2, rainyWeather()),
      entry(1, 2, rainyWeather()),
      entry(2, 2, rainyWeather()),
      entry(3, 2, emptyWeather()),
      entry(4, 2, emptyWeather()),
    ]
    const result = runInvite(entries, NEUTRAL_MOON)
    expect(result.reflection?.key).toBe('journey.light.invite.rain-run')
  })

  it('Given a quarter-ish waxing moon and no weather, should surface moon-waxing', () => {
    const result = runInvite([entry(0, 2)], {
      phase: 'firstQuarter',
      illumination: 0.5,
      waxing: true,
    })
    expect(result.reflection?.key).toBe('journey.light.invite.moon-waxing')
  })

  it('Given no closer condition, should say nothing — the lengthening and shortening of the days is Notice\u2019s line now', () => {
    expect(runInvite([entry(0, 2)], NEUTRAL_MOON, NOW).reflection).toBeNull()

    const autumn = new Date(2026, 8, 15, 12, 0, 0)
    expect(runInvite([entry(0, 2)], NEUTRAL_MOON, autumn).reflection).toBeNull()
  })
})

describe('[selectLightReflection] silence as a first-class outcome', () => {
  it('Given a brand-new account with no entries, should return null', () => {
    const result = selectLightReflection({
      entries: [],
      moon: NEUTRAL_MOON,
      now: NOW,
      lastShown: null,
    })
    expect(result.reflection).toBeNull()
    expect(result.shouldPersist).toBe(false)
  })
})

describe('[selectLightReflection] without superlatives (the Diario recap)', () => {
  const SUPERLATIVES = [
    'journey.light.recap.heaviest-day',
    'journey.light.recap.heaviest-today',
    'journey.light.recap.lightest-day',
    'journey.light.recap.lightest-today',
  ]
  const omit = (entries: LightReflectionEntry[], lastShown: LightReflectionState = preferRecap) =>
    selectLightReflection({ entries, moon: NEUTRAL_MOON, now: NOW, lastShown, omitSuperlatives: true })

  it.each([
    ['a heaviest day', [entry(1, 4), entry(2, 1), entry(3, 1), entry(4, 2), entry(5, 0)]],
    ['a heaviest today', [entry(0, 4), entry(1, 1), entry(2, 1), entry(3, 2), entry(4, 0)]],
    ['a lightest day', [entry(1, 0), entry(2, 2), entry(3, 2), entry(4, 2), entry(5, 2)]],
    ['a lightest today', [entry(0, 0), entry(1, 2), entry(2, 2), entry(3, 2), entry(4, 2)]],
  ])('Given %s, should never name the day', (_label, entries) => {
    const result = omit(entries)

    expect(SUPERLATIVES).not.toContain(result.reflection?.key)
    expect(result.reflection?.weekdayIndex).toBeUndefined()
  })

  it('Given a persisted superlative locked for today, should drop it and recompute', () => {
    const result = omit(
      [entry(0, 4), entry(1, 1), entry(2, 1), entry(3, 2), entry(4, 0)],
      { localDate: localDateString(NOW), category: 'recap', key: 'journey.light.recap.heaviest-today' },
    )

    expect(SUPERLATIVES).not.toContain(result.reflection?.key)
    expect(result.shouldPersist).toBe(true)
  })

  it('Given the default call, should still produce superlatives for the Ecos noticing that shares the selector', () => {
    const result = selectLightReflection({
      entries: [entry(1, 4), entry(2, 1), entry(3, 1), entry(4, 2), entry(5, 0)],
      moon: NEUTRAL_MOON,
      now: NOW,
      lastShown: preferRecap,
    })

    expect(result.reflection?.key).toBe('journey.light.recap.heaviest-day')
  })
})
