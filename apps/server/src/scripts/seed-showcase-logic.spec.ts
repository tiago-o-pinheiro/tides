import { describe, it, expect } from 'vitest'
import { GATES } from '@tides/patterns'
import { Models } from '@tides/models'
import { SHOWCASE_CORPORA } from './seed-showcase-corpus'
import {
  anniversaryDayKeys,
  assignShowcaseReflections,
  buildShowcaseDay,
  DENSE_ENTRY_PROBABILITY,
  DENSE_WINDOW_DAYS,
  localDayKeyOf,
  moonAngleFromPhase,
  reflectionWeekdays,
  REFLECTION_NO_REPEAT_DAYS,
  selectShowcaseDays,
  showcaseCapturedAt,
  SPARSE_ENTRY_PROBABILITY,
  targetLocalDayFor,
  toLocalDay,
  weekdayOfDayKey,
  type ShowcaseDay,
  type ShowcaseLocale,
} from './seed-showcase-logic'

const LOCALES: readonly ShowcaseLocale[] = ['en', 'es', 'pt-br']
const USER = 'showcase-user'
const NOW = new Date(2026, 8, 18, 21, 30)
const DAYS = 372

const daysFor = (now: Date = NOW, days: number = DAYS) =>
  selectShowcaseDays({ userId: USER, now, days })

const withMoon = (): ShowcaseDay[] =>
  daysFor().map((selection, index) =>
    buildShowcaseDay({
      userId: USER,
      selection,
      moonAngleRadians: ((index * 2 * Math.PI) / 29.53) % (2 * Math.PI),
    }),
  )

describe('[selectShowcaseDays]', () => {
  it('Given a dense band, should fill it close to the dense probability', () => {
    const dense = daysFor().filter((day) => day.band === 'dense')
    const rate = dense.length / DENSE_WINDOW_DAYS
    expect(rate).toBeGreaterThan(DENSE_ENTRY_PROBABILITY - 0.08)
    expect(rate).toBeLessThan(DENSE_ENTRY_PROBABILITY + 0.08)
  })

  it('Given a sparse tail, should fill it close to the sparse probability', () => {
    const sparse = daysFor().filter((day) => day.band === 'sparse')
    const rate = sparse.length / (DAYS - DENSE_WINDOW_DAYS)
    expect(rate).toBeGreaterThan(SPARSE_ENTRY_PROBABILITY - 0.08)
    expect(rate).toBeLessThan(SPARSE_ENTRY_PROBABILITY + 0.08)
  })

  it('Given the 180-day statistical window, should clear every maturity gate inside it', () => {
    const inWindow = daysFor().filter((day) => day.offsetDays < GATES.windowMaxDays)
    expect(inWindow.length).toBeGreaterThanOrEqual(GATES.globalMinEntries)
    expect(inWindow.length / GATES.windowMaxDays).toBeGreaterThan(GATES.densityMin)
  })

  it('Given a window wider than the dense band, should admit the sparse tail into the statistics', () => {
    const sparseInWindow = daysFor().filter(
      (day) => day.band === 'sparse' && day.offsetDays < GATES.windowMaxDays,
    )
    expect(GATES.windowMaxDays).toBeGreaterThan(DENSE_WINDOW_DAYS)
    expect(sparseInWindow.length).toBeGreaterThan(0)
  })

  it('Given a day beyond the statistical window, should still seed it for Journey depth', () => {
    const beyond = daysFor().filter((day) => day.offsetDays >= GATES.windowMaxDays)
    expect(beyond.length).toBeGreaterThan(50)
    expect(beyond.every((day) => day.band === 'sparse')).toBe(true)
  })

  it('Given any run, should guarantee today and all three anniversary days', () => {
    const anniversaries = anniversaryDayKeys(NOW)
    const keys = new Set(daysFor().map((day) => day.localDayKey))
    expect(keys.has(localDayKeyOf(toLocalDay(NOW)))).toBe(true)
    for (const period of ['week', 'month', 'year'] as const) {
      expect(keys.has(anniversaries[period])).toBe(true)
    }
    const anchors = daysFor().filter((day) => day.anchor !== null).map((day) => day.anchor)
    expect(new Set(anchors)).toEqual(new Set(['today', 'week', 'month', 'year']))
  })

  it('Given the same user twice, should select an identical field', () => {
    expect(daysFor()).toEqual(daysFor())
  })

  it('Given a different user, should select a different field', () => {
    expect(selectShowcaseDays({ userId: 'other', now: NOW, days: DAYS })).not.toEqual(daysFor())
  })
})

describe('[targetLocalDayFor]', () => {
  it('Given the 31st, should clamp the month target to the last day of a shorter month', () => {
    expect(targetLocalDayFor({ y: 2026, m: 2, d: 31 }, 'month')).toEqual({ y: 2026, m: 1, d: 28 })
  })

  it('Given 29 February, should clamp the year target to 28 February', () => {
    expect(targetLocalDayFor({ y: 2028, m: 1, d: 29 }, 'year')).toEqual({ y: 2027, m: 1, d: 28 })
  })

  it('Given the first of January, should roll the month target back into December', () => {
    expect(targetLocalDayFor({ y: 2026, m: 0, d: 1 }, 'month')).toEqual({ y: 2025, m: 11, d: 1 })
  })

  it('Given any day, should place the week target exactly seven days back', () => {
    expect(targetLocalDayFor({ y: 2026, m: 0, d: 3 }, 'week')).toEqual({ y: 2025, m: 11, d: 27 })
  })
})

describe('[selectShowcaseDays] anniversary clamping', () => {
  it('Given a 31st, should guarantee the clamped month anniversary day rather than an absent one', () => {
    const now = new Date(2026, 2, 31, 20, 0)
    const keys = new Set(daysFor(now).map((day) => day.localDayKey))
    expect(anniversaryDayKeys(now).month).toBe('2026-02-28')
    expect(keys.has('2026-02-28')).toBe(true)
  })
})

describe.each(LOCALES)('[assignShowcaseReflections] %s', (locale) => {
  const corpus = SHOWCASE_CORPORA[locale]
  const assign = () => {
    const days = withMoon()
    return { days, lines: assignShowcaseReflections({
      userId: USER,
      days,
      pools: corpus.reflections,
      anniversaryLines: corpus.anniversary,
      todayLine: corpus.today,
      locale,
    }) }
  }

  it('Given a year of entries, should never repeat a line inside the sliding window', () => {
    const { days, lines } = assign()
    const lastSeen = new Map<string, number>()
    const ordered = [...days].sort((a, b) => (a.localDayKey < b.localDayKey ? -1 : 1))
    ordered.forEach((day, index) => {
      const line = lines.get(day.localDayKey) as string
      const previous = lastSeen.get(line)
      if (previous !== undefined) {
        const gap = ordered[index]!.localDayKey
        const previousKey = ordered[previous]!.localDayKey
        const distance =
          (Date.parse(`${gap}T00:00:00Z`) - Date.parse(`${previousKey}T00:00:00Z`)) / 86_400_000
        expect(distance).toBeGreaterThanOrEqual(REFLECTION_NO_REPEAT_DAYS)
      }
      lastSeen.set(line, index)
    })
  })

  it('Given a station, should draw the line from that station pool', () => {
    const { days, lines } = assign()
    for (const day of days) {
      if (day.anchor !== null) continue
      expect(corpus.reflections[day.station]).toContain(lines.get(day.localDayKey))
    }
  })

  it('Given an anchor day, should use the fixed line for it', () => {
    const { days, lines } = assign()
    for (const day of days) {
      if (day.anchor === null) continue
      const expected = day.anchor === 'today' ? corpus.today : corpus.anniversary[day.anchor]
      expect(lines.get(day.localDayKey)).toBe(expected)
    }
  })

  it('Given a line that names a weekday, should never place it on an incompatible one', () => {
    const { days, lines } = assign()
    for (const day of days) {
      if (day.anchor !== null) continue
      const line = lines.get(day.localDayKey) as string
      expect(reflectionWeekdays(line, locale)).toContain(weekdayOfDayKey(day.localDayKey))
    }
  })

  it('Given the same input twice, should assign identically', () => {
    expect([...assign().lines]).toEqual([...assign().lines])
  })
})

describe('[reflectionWeekdays]', () => {
  it('Given a weekend line, should allow only Saturday and Sunday', () => {
    expect(reflectionWeekdays('Meant to rest this weekend and filled it instead.')).toEqual([0, 6])
  })

  it('Given a line carrying something from Monday, should allow only Tuesday through Friday', () => {
    expect(reflectionWeekdays('Carried the same tiredness from Monday straight into today.')).toEqual([2, 3, 4, 5])
  })

  it('Given a line naming another weekday, should exclude that weekday', () => {
    expect(reflectionWeekdays('Still thinking about Thursday.')).not.toContain(4)
  })

  it('Given a line with no weekday, should leave it unconstrained', () => {
    expect(reflectionWeekdays('The phone lay face down most of the afternoon.')).toHaveLength(7)
  })
})

describe('[reflectionWeekdays] other locales', () => {
  it('Given a Spanish weekend line, should allow only Saturday and Sunday', () => {
    expect(reflectionWeekdays('Quería descansar el fin de semana.', 'es')).toEqual([0, 6])
  })

  it('Given a Portuguese Monday tiredness line, should allow only Tuesday through Friday', () => {
    expect(reflectionWeekdays('O cansaço de segunda ainda está comigo.', 'pt-br')).toEqual([2, 3, 4, 5])
  })

  it('Given the Portuguese second cup, should not read it as Monday', () => {
    expect(reflectionWeekdays('fui buscar a segunda xícara.', 'pt-br')).toHaveLength(7)
  })

  it('Given a Spanish line naming Thursday, should exclude Thursday', () => {
    expect(reflectionWeekdays('Sigo pensando en el jueves.', 'es')).not.toContain(4)
  })
})

describe('[buildShowcaseDay]', () => {
  it('Given a full moon, should lift the mean intensity above a new moon', () => {
    const selections = daysFor()
    const meanAt = (angle: number): number => {
      const values = selections.map(
        (selection) => buildShowcaseDay({ userId: USER, selection, moonAngleRadians: angle }).intensity,
      )
      return values.reduce((sum, value) => sum + value, 0) / values.length
    }
    expect(meanAt(Math.PI)).toBeGreaterThan(meanAt(0) + 0.5)
  })

  it('Given a day, should keep the intensity inside the dial and paired with its station', () => {
    for (const day of withMoon()) {
      expect(day.intensity).toBeGreaterThanOrEqual(1)
      expect(day.intensity).toBeLessThanOrEqual(5)
      expect(Models.MOOD_INTENSITY[day.station]).toBe(day.intensity)
      expect(day.moodSlot).toBeGreaterThanOrEqual(0)
      expect(day.moodSlot).toBeLessThanOrEqual(4)
      expect(Math.abs(day.moodSlot - (day.intensity - 1))).toBeLessThanOrEqual(1)
    }
  })

  it('Given a day, should capture in the evening of that same day', () => {
    for (const day of withMoon()) {
      expect(day.capturedAt.toISOString().slice(0, 10)).toBe(day.localDayKey)
      expect(day.capturedAt.getUTCHours()).toBeGreaterThanOrEqual(18)
      expect(day.capturedAt.getUTCHours()).toBeLessThanOrEqual(20)
    }
  })

  it('Given a day key, should derive the capture instant without reading the entry stream', () => {
    const day = withMoon()[0] as ShowcaseDay
    expect(showcaseCapturedAt(USER, day.localDayKey)).toEqual(day.capturedAt)
  })
})

describe('[moonAngleFromPhase]', () => {
  it('Given a new moon, should return zero', () => {
    expect(moonAngleFromPhase({ illumination: 0, waxing: true })).toBeCloseTo(0, 6)
  })

  it('Given a full moon, should return half a turn', () => {
    expect(moonAngleFromPhase({ illumination: 1, waxing: true })).toBeCloseTo(Math.PI, 6)
  })

  it('Given equal illumination on either side, should reflect the waning half across the circle', () => {
    const waxing = moonAngleFromPhase({ illumination: 0.5, waxing: true })
    const waning = moonAngleFromPhase({ illumination: 0.5, waxing: false })
    expect(waxing + waning).toBeCloseTo(2 * Math.PI, 6)
  })
})
