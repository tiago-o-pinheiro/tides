import { describe, expect, it } from 'vitest'
import { resolveAnniversaryWindows } from './_resolve-anniversary-windows'

const NOW = new Date('2026-09-09T10:00:00.000Z')

const localDayWindow = (from: string, to: string) => ({ from, to })

const WEEK = localDayWindow('2026-09-01T22:00:00.000Z', '2026-09-02T22:00:00.000Z')
const MONTH = localDayWindow('2026-08-08T22:00:00.000Z', '2026-08-09T22:00:00.000Z')
const YEAR = localDayWindow('2025-09-08T22:00:00.000Z', '2025-09-09T22:00:00.000Z')

describe('[resolveAnniversaryWindows]', () => {
  it('Given all three pairs, should resolve three windows, longest first', () => {
    const windows = resolveAnniversaryWindows(
      {
        weekFrom: WEEK.from,
        weekTo: WEEK.to,
        monthFrom: MONTH.from,
        monthTo: MONTH.to,
        yearFrom: YEAR.from,
        yearTo: YEAR.to,
      },
      NOW,
    )

    expect(windows.map((window) => window.period)).toEqual(['year', 'month', 'week'])
    expect(windows[2]?.start?.toISOString()).toBe(WEEK.from)
    expect(windows[2]?.end?.toISOString()).toBe(WEEK.to)
  })

  it('Given no query at all, should resolve nothing rather than guessing a day', () => {
    expect(resolveAnniversaryWindows(undefined, NOW)).toEqual([])
  })

  it('Given only one pair, should resolve only that window', () => {
    const windows = resolveAnniversaryWindows({ weekFrom: WEEK.from, weekTo: WEEK.to }, NOW)

    expect(windows.map((window) => window.period)).toEqual(['week'])
  })

  it('Given a half-supplied pair, should skip that period rather than invent its other edge', () => {
    const windows = resolveAnniversaryWindows({ weekFrom: WEEK.from }, NOW)

    expect(windows).toEqual([])
  })

  it('Given a 23-hour day, should accept it as the spring daylight-saving day it is', () => {
    const windows = resolveAnniversaryWindows(
      { weekFrom: '2026-03-28T23:00:00.000Z', weekTo: '2026-03-29T22:00:00.000Z' },
      new Date('2026-04-04T10:00:00.000Z'),
    )

    expect(windows).toHaveLength(1)
  })

  it('Given a 25-hour day, should accept it as the autumn daylight-saving day it is', () => {
    const windows = resolveAnniversaryWindows(
      { weekFrom: '2026-10-24T22:00:00.000Z', weekTo: '2026-10-25T23:00:00.000Z' },
      new Date('2026-11-01T10:00:00.000Z'),
    )

    expect(windows).toHaveLength(1)
  })

  it('Given a span no calendar day could have, should refuse the request', () => {
    expect(() =>
      resolveAnniversaryWindows(
        { weekFrom: '2026-09-01T22:00:00.000Z', weekTo: '2026-09-08T22:00:00.000Z' },
        NOW,
      ),
    ).toThrow()
  })

  it('Given an unparseable instant, should refuse the request', () => {
    expect(() =>
      resolveAnniversaryWindows({ weekFrom: 'not-a-date', weekTo: WEEK.to }, NOW),
    ).toThrow()
  })

  it('Given a window further back than any anniversary reaches, should refuse the request', () => {
    expect(() =>
      resolveAnniversaryWindows(
        { yearFrom: '2020-09-08T22:00:00.000Z', yearTo: '2020-09-09T22:00:00.000Z' },
        NOW,
      ),
    ).toThrow()
  })

  it('Given a window in the future, should refuse the request', () => {
    expect(() =>
      resolveAnniversaryWindows(
        { weekFrom: '2026-09-20T22:00:00.000Z', weekTo: '2026-09-21T22:00:00.000Z' },
        NOW,
      ),
    ).toThrow()
  })

  it('Given civil day keys alone, should resolve a window per key with no instants', () => {
    const windows = resolveAnniversaryWindows(
      { weekDay: '2026-09-02', monthDay: '2026-08-09', yearDay: '2025-09-09' },
      NOW,
    )

    expect(windows).toEqual([
      { period: 'year', dayKey: '2025-09-09' },
      { period: 'month', dayKey: '2026-08-09' },
      { period: 'week', dayKey: '2026-09-02' },
    ])
  })

  it('Given a key and its instants, should carry both on the same window', () => {
    const [window] = resolveAnniversaryWindows(
      { weekDay: '2026-09-02', weekFrom: WEEK.from, weekTo: WEEK.to },
      NOW,
    )

    expect(window?.dayKey).toBe('2026-09-02')
    expect(window?.start?.toISOString()).toBe(WEEK.from)
  })

  it('Given a key that is not a real date, should refuse it', () => {
    expect(() => resolveAnniversaryWindows({ weekDay: '2026-02-30' }, NOW)).toThrow()
  })

  it('Given a key older than the lookback, should refuse it', () => {
    expect(() => resolveAnniversaryWindows({ yearDay: '2024-01-01' }, NOW)).toThrow()
  })

  it('Given a key further ahead than a zone ahead of the server can be, should refuse it', () => {
    expect(() => resolveAnniversaryWindows({ weekDay: '2026-09-20' }, NOW)).toThrow()
  })
})
