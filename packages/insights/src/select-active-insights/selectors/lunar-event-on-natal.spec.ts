import { describe, expect, it } from 'vitest'
import { buildChart, buildInput, lonFor, positionAt } from '../test-fixtures'
import { selectLunarEventOnNatal } from './lunar-event-on-natal'

describe('[selectLunarEventOnNatal]', () => {
  it('Given a new moon within 1 day of a natal Sun at 5° Taurus, should fire one row at priority 8', () => {
    const chart = buildChart({
      positions: {
        sun: positionAt('Taurus', 5, 5),
      },
    })
    const input = buildInput({
      sky: {},
      chart,
      now: new Date('2026-04-15T12:00:00Z'),
      lunation: {
        event: 'new-moon',
        dateUTC: '2026-04-15T08:00:00Z',
        absLongitude: lonFor('Taurus', 6),
        isEclipse: false,
      },
    })
    const out = selectLunarEventOnNatal(input)
    expect(out).toHaveLength(1)
    const row = out[0]!
    expect(row.templateId).toBe('lunar-event-new-moon-on-natal-sun')
    expect(row.priority).toBe(8)
    expect(row.copy.body.length).toBeGreaterThan(0)
    expect(row.contextJson).toMatchObject({
      natalTarget: { kind: 'planet', key: 'sun' },
    })
  })

  it('Given an eclipse-grade lunation on natal Sun, should lift priority to 9', () => {
    const chart = buildChart({
      positions: { sun: positionAt('Taurus', 5, 5) },
    })
    const input = buildInput({
      sky: {},
      chart,
      now: new Date('2026-04-15T12:00:00Z'),
      lunation: {
        event: 'full-moon',
        dateUTC: '2026-04-15T08:00:00Z',
        absLongitude: lonFor('Taurus', 6),
        isEclipse: true,
      },
    })
    const out = selectLunarEventOnNatal(input)
    expect(out[0]!.priority).toBe(9)
  })

  it('Given an eclipse 5 days away from natal Sun, should still surface (within ±7 day eclipse window)', () => {
    const chart = buildChart({
      positions: { sun: positionAt('Taurus', 5, 5) },
    })
    const input = buildInput({
      sky: {},
      chart,
      now: new Date('2026-04-20T12:00:00Z'),
      lunation: {
        event: 'full-moon',
        dateUTC: '2026-04-15T08:00:00Z',
        absLongitude: lonFor('Taurus', 6),
        isEclipse: true,
      },
    })
    const out = selectLunarEventOnNatal(input)
    expect(out).toHaveLength(1)
  })

  it('Given a non-eclipse 5 days away from natal Sun, should drop (outside ±2 day window)', () => {
    const chart = buildChart({
      positions: { sun: positionAt('Taurus', 5, 5) },
    })
    const input = buildInput({
      sky: {},
      chart,
      now: new Date('2026-04-20T12:00:00Z'),
      lunation: {
        event: 'full-moon',
        dateUTC: '2026-04-15T08:00:00Z',
        absLongitude: lonFor('Taurus', 6),
        isEclipse: false,
      },
    })
    const out = selectLunarEventOnNatal(input)
    expect(out).toEqual([])
  })

  it('Given a lunation 5° from natal Sun (outside 3° orb), should drop', () => {
    const chart = buildChart({
      positions: { sun: positionAt('Taurus', 5, 5) },
    })
    const input = buildInput({
      sky: {},
      chart,
      now: new Date('2026-04-15T12:00:00Z'),
      lunation: {
        event: 'new-moon',
        dateUTC: '2026-04-15T08:00:00Z',
        absLongitude: lonFor('Taurus', 12),
        isEclipse: false,
      },
    })
    const out = selectLunarEventOnNatal(input)
    expect(out).toEqual([])
  })

  it('Given a lunation 1.5° from natal Moon (outside the 1° moon-involved orb), should drop', () => {
    const chart = buildChart({
      positions: { moon: positionAt('Cancer', 12, 7) },
    })
    const input = buildInput({
      sky: {},
      chart,
      now: new Date('2026-04-15T12:00:00Z'),
      lunation: {
        event: 'new-moon',
        dateUTC: '2026-04-15T08:00:00Z',
        absLongitude: lonFor('Cancer', 13.5),
        isEclipse: false,
      },
    })
    const out = selectLunarEventOnNatal(input)
    expect(out).toEqual([])
  })

  it('Given a chart with the natal target in cuspUncertainBodies, should drop the matching row', () => {
    const chart = buildChart({
      cuspUncertainBodies: ['mercury'],
      positions: {
        mercury: positionAt('Gemini', 5, 6, true),
      },
    })
    const input = buildInput({
      sky: {},
      chart,
      now: new Date('2026-04-15T12:00:00Z'),
      lunation: {
        event: 'new-moon',
        dateUTC: '2026-04-15T08:00:00Z',
        absLongitude: lonFor('Gemini', 6),
        isEclipse: false,
      },
    })
    const out = selectLunarEventOnNatal(input)
    expect(out).toEqual([])
  })

  it('Given chartIntegrity=partial, should drop entirely', () => {
    const chart = buildChart({
      chartIntegrity: 'partial',
      positions: { sun: positionAt('Taurus', 5, 5) },
    })
    const input = buildInput({
      sky: {},
      chart,
      now: new Date('2026-04-15T12:00:00Z'),
      lunation: {
        event: 'new-moon',
        dateUTC: '2026-04-15T08:00:00Z',
        absLongitude: lonFor('Taurus', 6),
        isEclipse: false,
      },
    })
    const out = selectLunarEventOnNatal(input)
    expect(out).toEqual([])
  })

  it('Given chart=null (anonymous user), should drop entirely', () => {
    const input = buildInput({
      sky: {},
      chart: null,
      now: new Date('2026-04-15T12:00:00Z'),
      lunation: {
        event: 'new-moon',
        dateUTC: '2026-04-15T08:00:00Z',
        absLongitude: lonFor('Taurus', 6),
        isEclipse: false,
      },
    })
    const out = selectLunarEventOnNatal(input)
    expect(out).toEqual([])
  })

  it('Given lunation undefined, should drop entirely', () => {
    const chart = buildChart({})
    const input = buildInput({
      sky: {},
      chart,
      now: new Date('2026-04-15T12:00:00Z'),
    })
    const out = selectLunarEventOnNatal(input)
    expect(out).toEqual([])
  })

  it('Given two natal targets in orb (Mercury at 5° Gemini, Sun at 8° Gemini, lunation at 6° Gemini), should pick the tightest contact', () => {
    const chart = buildChart({
      positions: {
        mercury: positionAt('Gemini', 5, 6),
        sun: positionAt('Gemini', 8, 6),
      },
    })
    const input = buildInput({
      sky: {},
      chart,
      now: new Date('2026-04-15T12:00:00Z'),
      lunation: {
        event: 'new-moon',
        dateUTC: '2026-04-15T08:00:00Z',
        absLongitude: lonFor('Gemini', 6),
        isEclipse: false,
      },
    })
    const out = selectLunarEventOnNatal(input)
    expect(out).toHaveLength(1)
    expect(out[0]!.templateId).toBe('lunar-event-new-moon-on-natal-mercury')
  })

  it('Given a non-eclipse lunation, should expose ±2-day window around exact and exactAt equal to dateUTC', () => {
    const chart = buildChart({
      positions: { sun: positionAt('Taurus', 5, 5) },
    })
    const input = buildInput({
      sky: {},
      chart,
      now: new Date('2026-04-15T12:00:00Z'),
      lunation: {
        event: 'new-moon',
        dateUTC: '2026-04-15T08:00:00Z',
        absLongitude: lonFor('Taurus', 6),
        isEclipse: false,
      },
    })
    const ctx = selectLunarEventOnNatal(input)[0]!.contextJson as {
      windowStart: string
      windowEnd: string
      exactAt: string
    }
    expect(ctx.exactAt).toBe('2026-04-15T08:00:00Z')
    expect(ctx.windowStart).toBe('2026-04-13T08:00:00.000Z')
    expect(ctx.windowEnd).toBe('2026-04-17T08:00:00.000Z')
  })

  it('Given an eclipse-grade lunation, should expose a ±7-day window around exact', () => {
    const chart = buildChart({
      positions: { sun: positionAt('Taurus', 5, 5) },
    })
    const input = buildInput({
      sky: {},
      chart,
      now: new Date('2026-04-15T12:00:00Z'),
      lunation: {
        event: 'full-moon',
        dateUTC: '2026-04-15T08:00:00Z',
        absLongitude: lonFor('Taurus', 6),
        isEclipse: true,
      },
    })
    const ctx = selectLunarEventOnNatal(input)[0]!.contextJson as {
      windowStart: string
      windowEnd: string
      exactAt: string
    }
    expect(ctx.exactAt).toBe('2026-04-15T08:00:00Z')
    expect(ctx.windowStart).toBe('2026-04-08T08:00:00.000Z')
    expect(ctx.windowEnd).toBe('2026-04-22T08:00:00.000Z')
  })

  describe('deixis variant selection (Ruling 5)', () => {
    const chart = buildChart({ positions: { sun: positionAt('Taurus', 5, 5) } })

    it('Given lunation.deixis is "exact-day", should resolve the exact-day catalog copy', () => {
      const input = buildInput({
        sky: {},
        chart,
        now: new Date('2026-04-15T12:00:00Z'),
        lunation: {
          event: 'new-moon',
          dateUTC: '2026-04-15T08:00:00Z',
          absLongitude: lonFor('Taurus', 6),
          isEclipse: false,
          deixis: 'exact-day',
        },
      })
      const body = selectLunarEventOnNatal(input)[0]!.copy.body
      expect(body).toContain('Today\'s new moon')
    })

    it('Given lunation.deixis is "window", should resolve the window catalog copy with no absolute-day deixis', () => {
      const input = buildInput({
        sky: {},
        chart,
        now: new Date('2026-04-16T20:00:00Z'),
        lunation: {
          event: 'new-moon',
          dateUTC: '2026-04-15T08:00:00Z',
          absLongitude: lonFor('Taurus', 6),
          isEclipse: false,
          deixis: 'window',
        },
      })
      const body = selectLunarEventOnNatal(input)[0]!.copy.body
      expect(body).toContain('These days, the new moon')
      expect(body.toLowerCase()).not.toContain('today')
    })

    it('Given lunation.deixis is undefined, should default to the exact-day catalog copy', () => {
      const input = buildInput({
        sky: {},
        chart,
        now: new Date('2026-04-15T12:00:00Z'),
        lunation: {
          event: 'new-moon',
          dateUTC: '2026-04-15T08:00:00Z',
          absLongitude: lonFor('Taurus', 6),
          isEclipse: false,
        },
      })
      const body = selectLunarEventOnNatal(input)[0]!.copy.body
      expect(body).toContain('Today\'s new moon')
    })

    it('Given the same lunation event, both deixis variants should share one eventKey (no cooldown interaction)', () => {
      const exactDayKey = selectLunarEventOnNatal(
        buildInput({
          sky: {},
          chart,
          now: new Date('2026-04-15T12:00:00Z'),
          lunation: {
            event: 'new-moon',
            dateUTC: '2026-04-15T08:00:00Z',
            absLongitude: lonFor('Taurus', 6),
            isEclipse: false,
            deixis: 'exact-day',
          },
        }),
      )[0]!.eventKey
      const windowKey = selectLunarEventOnNatal(
        buildInput({
          sky: {},
          chart,
          now: new Date('2026-04-16T20:00:00Z'),
          lunation: {
            event: 'new-moon',
            dateUTC: '2026-04-15T08:00:00Z',
            absLongitude: lonFor('Taurus', 6),
            isEclipse: false,
            deixis: 'window',
          },
        }),
      )[0]!.eventKey
      expect(windowKey).toBe(exactDayKey)
    })
  })

  describe('2026-08-12 regression — the real total solar eclipse new moon (Ruling 2)', () => {
    const EXACT_ISO = '2026-08-12T17:37:58.125Z'
    const EXACT_MS = new Date(EXACT_ISO).getTime()
    const DAY_MS = 24 * 60 * 60 * 1000
    const LUNATION_ABS_LON = lonFor('Leo', 20.0323)

    const chart = buildChart({ positions: { sun: positionAt('Leo', 20, 5) } })

    const runAt = (offsetDays: number) =>
      selectLunarEventOnNatal(
        buildInput({
          sky: {},
          chart,
          now: new Date(EXACT_MS + offsetDays * DAY_MS),
          lunation: {
            event: 'new-moon',
            dateUTC: EXACT_ISO,
            absLongitude: LUNATION_ABS_LON,
            isEclipse: true,
          },
        }),
      )

    it('Given +2 days from exact, should still be alive (within the ±7-day eclipse window)', () => {
      expect(runAt(2)).toHaveLength(1)
    })

    it('Given +7 days from exact, should still be alive at the eclipse window edge', () => {
      expect(runAt(7)).toHaveLength(1)
    })

    it('Given +8 days from exact, should be gone — even an eclipse-grade lunation does not survive past ±7 days', () => {
      expect(runAt(8)).toEqual([])
    })
  })
})
