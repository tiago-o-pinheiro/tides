import { describe, expect, it } from 'vitest'
import { patternLine, sinceLastLine } from '../../../services/ai/daily-prompt-lines'
import {
  computePattern,
  computeSinceLast,
  currentEntryFrom,
  momentFor,
  skyExtrasFor,
  type DailyCurrentEntry,
  type DailyHistoryRow,
} from './_daily-context'

const DAY_MS = 86_400_000
const NOW = new Date('2026-10-04T17:40:00.000Z')

const daysAgo = (days: number, hoursShift = 0): Date =>
  new Date(NOW.getTime() - days * DAY_MS + hoursShift * 3_600_000)

const snapshot = (
  overrides: Partial<NonNullable<DailyHistoryRow['weatherSnapshot']>> = {},
): NonNullable<DailyHistoryRow['weatherSnapshot']> => ({
  temperatureC: 14,
  weatherCode: 61,
  pressureHpa: 1008,
  sunsetAt: new Date('2026-10-04T17:02:00.000Z'),
  isReplayFetched: false,
  ...overrides,
})

const row = (overrides: Partial<DailyHistoryRow> = {}): DailyHistoryRow => ({
  capturedAt: daysAgo(9),
  localDayKey: '2026-09-25',
  descriptor: 'grateful',
  moodSlot: null,
  intensity: 3,
  reflection: 'a quiet one',
  weatherSnapshot: snapshot(),
  memoryFact: null,
  ...overrides,
})

const current = (overrides: Partial<DailyCurrentEntry> = {}): DailyCurrentEntry => ({
  capturedAt: NOW,
  localDayKey: '2026-10-04',
  descriptor: 'grateful',
  moodSlot: null,
  intensity: 4,
  reflection: 'slept badly, long day',
  weatherSnapshot: {
    ...snapshot(),
    apparentTemperatureC: 11,
    windSpeedMs: 8.3,
    sunriseAt: new Date('2026-10-04T06:05:00.000Z'),
  },
  ...overrides,
})

describe('[momentFor]', () => {
  it('Given a client zone, should take weekday and local time from it and relate to sunset', () => {
    const moment = momentFor({
      capturedAt: NOW,
      localDayKey: '2026-10-04',
      partOfDay: 'evening',
      clientTimeZone: 'Europe/Madrid',
      sunriseAt: new Date('2026-10-04T06:05:00.000Z'),
      sunsetAt: new Date('2026-10-04T17:02:00.000Z'),
    })

    expect(moment).toEqual({
      weekday: 'Sunday',
      partOfDay: 'evening',
      localTime: '19:40',
      minutesFromSunrise: 695,
      minutesFromSunset: 38,
    })
  })

  it('Given a zone where the instant falls on the next calendar day, should take that weekday', () => {
    const moment = momentFor({
      capturedAt: new Date('2026-10-04T23:30:00.000Z'),
      localDayKey: '2026-10-04',
      partOfDay: 'night',
      clientTimeZone: 'Asia/Tokyo',
      sunriseAt: null,
      sunsetAt: null,
    })

    expect(moment.weekday).toBe('Monday')
    expect(moment.localTime).toBe('08:30')
    expect(moment.minutesFromSunset).toBeNull()
  })

  it('Given no zone, should take the weekday from the local day key and carry no local time', () => {
    const moment = momentFor({
      capturedAt: NOW,
      localDayKey: '2026-10-03',
      partOfDay: 'evening',
      sunriseAt: null,
      sunsetAt: new Date('2026-10-04T17:02:00.000Z'),
    })

    expect(moment.weekday).toBe('Saturday')
    expect(moment.localTime).toBeNull()
    expect(moment.minutesFromSunset).toBe(38)
  })

  it('Given an invalid zone and no day key, should carry no weekday and no local time rather than throw', () => {
    const moment = momentFor({
      capturedAt: NOW,
      localDayKey: null,
      partOfDay: 'evening',
      clientTimeZone: 'not/a-zone',
      sunriseAt: null,
      sunsetAt: null,
    })

    expect(moment.weekday).toBeNull()
    expect(moment.localTime).toBeNull()
  })
})

describe('[skyExtrasFor]', () => {
  it('Given a trusted snapshot and a previous trusted reading within two days, should carry the pressure delta', () => {
    const extras = skyExtrasFor(current(), [
      row({ capturedAt: daysAgo(1), weatherSnapshot: snapshot({ pressureHpa: 1015 }) }),
    ])

    expect(extras).toEqual({ apparentTemperatureC: 11, windSpeedMs: 8.3, pressureDeltaHpa: -7 })
  })

  it('Given the previous reading is older than two days, should carry no pressure delta', () => {
    const extras = skyExtrasFor(current(), [
      row({ capturedAt: daysAgo(3), weatherSnapshot: snapshot({ pressureHpa: 1015 }) }),
    ])

    expect(extras?.pressureDeltaHpa).toBeNull()
  })

  it('Given a replayed previous reading, should skip it rather than compare against it', () => {
    const extras = skyExtrasFor(current(), [
      row({ capturedAt: daysAgo(1), weatherSnapshot: snapshot({ pressureHpa: 1015, isReplayFetched: true }) }),
    ])

    expect(extras?.pressureDeltaHpa).toBeNull()
  })

  it('Given a replayed current snapshot, should carry nothing', () => {
    expect(
      skyExtrasFor(current({ weatherSnapshot: { ...current().weatherSnapshot!, isReplayFetched: true } }), []),
    ).toBeNull()
  })
})

describe('[computeSinceLast]', () => {
  it('Given a 4°C drop exactly, should carry it; at 3.9°C it should not', () => {
    const at4 = computeSinceLast(current(), [row({ weatherSnapshot: snapshot({ temperatureC: 18 }) })])
    const at39 = computeSinceLast(current(), [row({ weatherSnapshot: snapshot({ temperatureC: 17.9 }) })])

    expect(at4?.temperatureDeltaC).toBe(-4)
    expect(at39).toBeNull()
  })

  it('Given a category change from clear to rain, should carry it; cloud to cloud should not', () => {
    const changed = computeSinceLast(current(), [row({ weatherSnapshot: snapshot({ weatherCode: 0 }) })])
    const same = computeSinceLast(
      current({ weatherSnapshot: { ...current().weatherSnapshot!, weatherCode: 3 } }),
      [row({ weatherSnapshot: snapshot({ weatherCode: 45 }) })],
    )

    expect(changed?.conditionChange).toEqual({ from: 'clear', to: 'rain' })
    expect(same).toBeNull()
  })

  it('Given a sunset reference at least ten days old drifting 10 min, should carry it; at 9 min it should not', () => {
    const base = row({ capturedAt: daysAgo(12), localDayKey: '2026-09-22' })
    const tenMin = computeSinceLast(current(), [
      row({ capturedAt: daysAgo(2) }),
      { ...base, weatherSnapshot: snapshot({ sunsetAt: new Date('2026-09-22T17:12:00.000Z') }) },
    ])
    const nineMin = computeSinceLast(current(), [
      row({ capturedAt: daysAgo(2) }),
      { ...base, weatherSnapshot: snapshot({ sunsetAt: new Date('2026-09-22T17:11:00.000Z') }) },
    ])

    expect(tenMin?.sunsetDrift).toEqual({ minutes: -10, daysAgo: 12 })
    expect(sinceLastLine(tenMin, 'en')).toBe(
      'Since their last entry (2 days ago): sunset a little earlier than two weeks ago',
    )
    expect(nineMin).toBeNull()
  })

  it('Given a reference only nine days old, should not use it for the sunset drift', () => {
    const result = computeSinceLast(current(), [
      row({ capturedAt: daysAgo(9), weatherSnapshot: snapshot({ sunsetAt: new Date('2026-09-25T17:30:00.000Z') }) }),
    ])

    expect(result).toBeNull()
  })

  it('Given the previous entry is older than 30 days, should carry nothing', () => {
    expect(
      computeSinceLast(current(), [row({ capturedAt: daysAgo(31), weatherSnapshot: snapshot({ temperatureC: 30 }) })]),
    ).toBeNull()
  })

  it('Given the previous entry has a replayed snapshot, should look past it to the next trusted one', () => {
    const result = computeSinceLast(current(), [
      row({ capturedAt: daysAgo(1), weatherSnapshot: snapshot({ temperatureC: 30, isReplayFetched: true }) }),
      row({ capturedAt: daysAgo(5), weatherSnapshot: snapshot({ temperatureC: 20 }) }),
    ])

    expect(result?.daysAgo).toBe(5)
    expect(result?.temperatureDeltaC).toBe(-6)
  })

  it('Given a current replayed snapshot, should carry nothing', () => {
    expect(
      computeSinceLast(current({ weatherSnapshot: { ...current().weatherSnapshot!, isReplayFetched: true } }), [
        row({ weatherSnapshot: snapshot({ temperatureC: 30 }) }),
      ]),
    ).toBeNull()
  })
})

describe('[computePattern]', () => {
  const OPTIONS = { clientTimeZone: 'Europe/Madrid', partOfDay: 'evening' as const }

  it('Given the same word chosen 9 days ago in the evening under rain, should carry both qualifiers', () => {
    const pattern = computePattern(current(), [row({ capturedAt: daysAgo(9) })], OPTIONS)

    expect(pattern?.sameWord).toEqual({ daysAgo: 9, alsoPartOfDay: 'evening', alsoCondition: 'rain' })
  })

  it('Given the same word chosen in the morning under clear sky, should carry neither qualifier', () => {
    const pattern = computePattern(
      current(),
      [row({ capturedAt: daysAgo(9, -10), weatherSnapshot: snapshot({ weatherCode: 0 }) })],
      OPTIONS,
    )

    expect(pattern?.sameWord).toEqual({ daysAgo: 9, alsoPartOfDay: null, alsoCondition: null })
  })

  it('Given no client zone, should never claim the part of day of the earlier entry', () => {
    const pattern = computePattern(current(), [row()], { partOfDay: 'evening' })

    expect(pattern?.sameWord?.alsoPartOfDay).toBeNull()
  })

  it('Given the word differs only in case, should still match it', () => {
    const pattern = computePattern(current({ descriptor: 'Grateful' }), [row()], OPTIONS)

    expect(pattern?.sameWord?.daysAgo).toBe(9)
  })

  it('Given the last three entries all felt more strongly, should carry "more"; mixed should carry nothing', () => {
    const stronger = computePattern(
      current({ descriptor: 'other' }),
      [
        row({ capturedAt: daysAgo(1), intensity: 5 }),
        row({ capturedAt: daysAgo(2), intensity: 5 }),
        row({ capturedAt: daysAgo(3), intensity: 5 }),
      ],
      OPTIONS,
    )
    const mixed = computePattern(
      current({ descriptor: 'other' }),
      [
        row({ capturedAt: daysAgo(1), intensity: 5 }),
        row({ capturedAt: daysAgo(2), intensity: 4 }),
        row({ capturedAt: daysAgo(3), intensity: 5 }),
      ],
      OPTIONS,
    )

    expect(stronger?.intensityTrend).toBe('more')
    expect(mixed).toBeNull()
  })

  it('Given only two earlier entries, should carry no trend', () => {
    const pattern = computePattern(
      current({ descriptor: 'other' }),
      [row({ capturedAt: daysAgo(1), intensity: 1 }), row({ capturedAt: daysAgo(2), intensity: 1 })],
      OPTIONS,
    )

    expect(pattern).toBeNull()
  })

  it('Given a keyword kept on two earlier entries this month whose text carries it, and today carries it too, should name the third', () => {
    const rows = [
      row({ capturedAt: daysAgo(2), localDayKey: '2026-10-02', descriptor: 'x', reflection: 'Sleep was short', memoryFact: { keywords: ['sleep'] } }),
      row({ capturedAt: daysAgo(3), localDayKey: '2026-10-01', descriptor: 'x', reflection: 'no sleep again', memoryFact: { keywords: ['sleep', 'work'] } }),
    ]

    const pattern = computePattern(current({ descriptor: 'y', reflection: 'Slept badly; sleep is thin' }), rows, OPTIONS)

    expect(pattern?.monthKeyword).toEqual({ ordinal: 3, keyword: 'sleep' })
    expect(patternLine(pattern, 'en')).toContain('third entry this month about sleep')
  })

  it('Given the keyword is kept but absent from the row text, should not count that row', () => {
    const rows = [
      row({ capturedAt: daysAgo(2), localDayKey: '2026-10-02', descriptor: 'x', reflection: 'short night', memoryFact: { keywords: ['sleep'] } }),
      row({ capturedAt: daysAgo(3), localDayKey: '2026-10-01', descriptor: 'x', reflection: 'no sleep again', memoryFact: { keywords: ['sleep'] } }),
    ]

    expect(computePattern(current({ descriptor: 'y', reflection: 'sleep is thin' }), rows, OPTIONS)).toBeNull()
  })

  it('Given the keyword is absent from today\'s reflection, should not claim today is about it', () => {
    const rows = [
      row({ capturedAt: daysAgo(2), localDayKey: '2026-10-02', descriptor: 'x', reflection: 'sleep short', memoryFact: { keywords: ['sleep'] } }),
      row({ capturedAt: daysAgo(3), localDayKey: '2026-10-01', descriptor: 'x', reflection: 'no sleep again', memoryFact: { keywords: ['sleep'] } }),
      row({ capturedAt: daysAgo(4), localDayKey: '2026-10-01', descriptor: 'x', reflection: 'sleep again', memoryFact: { keywords: ['sleep'] } }),
    ]

    expect(computePattern(current({ descriptor: 'y', intensity: 3, reflection: 'a long walk' }), rows, OPTIONS)).toBeNull()
  })

  it('Given the matching rows fall in last month, should not count them', () => {
    const rows = [
      row({ capturedAt: daysAgo(6), localDayKey: '2026-09-28', descriptor: 'x', reflection: 'sleep short', memoryFact: { keywords: ['sleep'] } }),
      row({ capturedAt: daysAgo(7), localDayKey: '2026-09-27', descriptor: 'x', reflection: 'no sleep', memoryFact: { keywords: ['sleep'] } }),
    ]

    expect(computePattern(current({ descriptor: 'y', reflection: 'sleep is thin' }), rows, OPTIONS)).toBeNull()
  })

  it('Given entries on seven consecutive days, should carry no streak, no day count and no missing-day language', () => {
    const rows = Array.from({ length: 7 }, (_, index) =>
      row({ capturedAt: daysAgo(index + 1), descriptor: 'other', intensity: 4 }),
    )

    const pattern = computePattern(current({ descriptor: 'other' }), rows, OPTIONS)
    const line = patternLine(pattern, 'en')

    expect(line).toBe('Their own recent pattern: last chose this word 1 day ago, also an evening, also rain')
    expect(line).not.toMatch(/in a row|consecutive|streak|haven't|missed|skipped|\b7\b/i)
  })

  it('Given a gap of 20 days with nothing written, should say nothing about the gap', () => {
    const pattern = computePattern(current({ descriptor: 'other' }), [row({ capturedAt: daysAgo(20), descriptor: 'other' })], OPTIONS)

    expect(patternLine(pattern, 'en')).toContain('last chose this word 20 days ago')
    expect(patternLine(pattern, 'en')).not.toMatch(/in a row|consecutive|streak|haven't|missed|skipped|gap/i)
  })

  it('Given rows older than 60 days, should ignore them', () => {
    expect(computePattern(current(), [row({ capturedAt: daysAgo(61) })], OPTIONS)).toBeNull()
  })

  it('Given a row captured after the current entry, should ignore it', () => {
    expect(computePattern(current(), [row({ capturedAt: daysAgo(-1) })], OPTIONS)).toBeNull()
  })
})

describe('[currentEntryFrom]', () => {
  it('Given a mood entry row with the extra snapshot columns missing, should default them to null', () => {
    const entry = currentEntryFrom({
      id: 'e1',
      intensity: 3,
      descriptor: 'calm',
      reflection: 'ok',
      moodSlot: null,
      capturedAt: NOW,
      moonPhase: null,
      astroSnapshot: null,
      weatherSnapshot: { temperatureC: 20, weatherCode: 1, cloudCoverPct: 10, precipitationMm: 0 },
    })

    expect(entry.weatherSnapshot).toEqual({
      temperatureC: 20,
      weatherCode: 1,
      pressureHpa: null,
      sunsetAt: null,
      sunriseAt: null,
      apparentTemperatureC: null,
      windSpeedMs: null,
      isReplayFetched: null,
    })
    expect(entry.localDayKey).toBeNull()
  })
})
