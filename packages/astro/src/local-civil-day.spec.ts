import { describe, it, expect } from 'vitest'
import {
  civilDayWindow,
  localDayKeyOf,
  localMidnightUtc,
  shiftDayKey,
  epochDayFromDayKey,
  dayKeyFromEpochDay,
  isWithinWindow,
} from './local-civil-day'

describe('[localMidnightUtc]', () => {
  it('Given UTC, local midnight is the same UTC instant', () => {
    expect(localMidnightUtc('2024-01-10', 'UTC').toISOString()).toBe('2024-01-10T00:00:00.000Z')
  })

  it('Given a positive-offset zone (Madrid, +1 in winter), midnight is one hour earlier in UTC', () => {
    expect(localMidnightUtc('2024-01-10', 'Europe/Madrid').toISOString()).toBe('2024-01-09T23:00:00.000Z')
  })

  it('Given a negative-offset zone (Sao Paulo, -3), midnight is three hours later in UTC', () => {
    expect(localMidnightUtc('2024-01-10', 'America/Sao_Paulo').toISOString()).toBe('2024-01-10T03:00:00.000Z')
  })

  it('Given a spring-forward day where the transition lands exactly on local midnight (Havana 2026-03-08), should return the transition instant instead of the day before', () => {
    const result = localMidnightUtc('2026-03-08', 'America/Havana')
    expect(result.toISOString()).toBe('2026-03-08T05:00:00.000Z')
    expect(localDayKeyOf(result, 'America/Havana')).toBe('2026-03-08')
  })

  it('Given a spring-forward day where the transition lands exactly on local midnight (Santiago 2026-09-06), should return the transition instant instead of the day before', () => {
    const result = localMidnightUtc('2026-09-06', 'America/Santiago')
    expect(result.toISOString()).toBe('2026-09-06T04:00:00.000Z')
    expect(localDayKeyOf(result, 'America/Santiago')).toBe('2026-09-06')
  })

  it('Given a fall-back day where local midnight occurs unambiguously before the repeated hour (Havana 2026-11-01), should return the first occurrence', () => {
    const result = localMidnightUtc('2026-11-01', 'America/Havana')
    expect(result.toISOString()).toBe('2026-11-01T04:00:00.000Z')
    expect(localDayKeyOf(result, 'America/Havana')).toBe('2026-11-01')
  })

  it('Given the day before a spring-forward skip (Havana 2026-03-07), midnight still exists normally and is unaffected by the fix', () => {
    expect(localMidnightUtc('2026-03-07', 'America/Havana').toISOString()).toBe('2026-03-07T05:00:00.000Z')
  })
})

describe('[civilDayWindow] partition across a DST transition', () => {
  it('Given a spring-forward skip (Havana 2026-03-08), the transition instant belongs to the new day only — no gap or overlap with the day before', () => {
    const mar7 = civilDayWindow('2026-03-07', 'America/Havana')
    const mar8 = civilDayWindow('2026-03-08', 'America/Havana')
    const transition = mar8.start
    expect(mar7.end.getTime()).toBe(transition.getTime())
    expect(isWithinWindow(transition, mar7)).toBe(false)
    expect(isWithinWindow(transition, mar8)).toBe(true)
    expect(isWithinWindow(new Date(transition.getTime() - 1), mar7)).toBe(true)
    expect(isWithinWindow(new Date(transition.getTime() - 1), mar8)).toBe(false)
  })

  it('Given a spring-forward skip (Santiago 2026-09-06), the transition instant belongs to the new day only — no gap or overlap with the day before', () => {
    const sep5 = civilDayWindow('2026-09-05', 'America/Santiago')
    const sep6 = civilDayWindow('2026-09-06', 'America/Santiago')
    const transition = sep6.start
    expect(sep5.end.getTime()).toBe(transition.getTime())
    expect(isWithinWindow(transition, sep5)).toBe(false)
    expect(isWithinWindow(transition, sep6)).toBe(true)
  })

  it('Given a fall-back repeat (Havana 2026-11-01), the repeated local hour still belongs to exactly one civil-day window on each side', () => {
    const oct31 = civilDayWindow('2026-10-31', 'America/Havana')
    const nov1 = civilDayWindow('2026-11-01', 'America/Havana')
    const nov2 = civilDayWindow('2026-11-02', 'America/Havana')
    expect(oct31.end.getTime()).toBe(nov1.start.getTime())
    expect(nov1.end.getTime()).toBe(nov2.start.getTime())
    expect(isWithinWindow(nov1.start, oct31)).toBe(false)
    expect(isWithinWindow(nov1.start, nov1)).toBe(true)
    expect(isWithinWindow(new Date(nov1.end.getTime() - 1), nov1)).toBe(true)
    expect(isWithinWindow(new Date(nov1.end.getTime() - 1), nov2)).toBe(false)
  })
})

describe('[localDayKeyOf]', () => {
  it('Given an instant just after UTC midnight, buckets to the same day in Madrid but the previous day in Sao Paulo', () => {
    const instant = new Date('2024-01-10T01:31:00Z')
    expect(localDayKeyOf(instant, 'Europe/Madrid')).toBe('2024-01-10')
    expect(localDayKeyOf(instant, 'America/Sao_Paulo')).toBe('2024-01-09')
  })

  it('Given zones read in alternation, should answer each from its own zone every time', () => {
    const instant = new Date('2024-01-10T01:31:00Z')
    const readings = ['Europe/Madrid', 'America/Sao_Paulo', 'Europe/Madrid', 'America/Sao_Paulo'].map(
      (timeZone) => [localDayKeyOf(instant, timeZone), localMidnightUtc('2024-01-10', timeZone).toISOString()],
    )

    expect(readings).toEqual([
      ['2024-01-10', '2024-01-09T23:00:00.000Z'],
      ['2024-01-09', '2024-01-10T03:00:00.000Z'],
      ['2024-01-10', '2024-01-09T23:00:00.000Z'],
      ['2024-01-09', '2024-01-10T03:00:00.000Z'],
    ])
  })

  it('Given an unknown zone, should refuse it on every call, not only the first', () => {
    const instant = new Date('2024-01-10T01:31:00Z')

    expect(() => localDayKeyOf(instant, 'Nowhere/Atlantis')).toThrow(RangeError)
    expect(() => localDayKeyOf(instant, 'Nowhere/Atlantis')).toThrow(RangeError)
    expect(() => localMidnightUtc('2024-01-10', 'Nowhere/Atlantis')).toThrow(RangeError)
    expect(() => localMidnightUtc('2024-01-10', 'Nowhere/Atlantis')).toThrow(RangeError)
  })
})

describe('[civilDayWindow]', () => {
  it('Given a UTC day, spans exactly 24 hours with a mid-day anchor', () => {
    const window = civilDayWindow('2024-01-10', 'UTC')
    expect(window.start.toISOString()).toBe('2024-01-10T00:00:00.000Z')
    expect(window.end.toISOString()).toBe('2024-01-11T00:00:00.000Z')
    expect(window.anchor.toISOString()).toBe('2024-01-10T12:00:00.000Z')
  })

  it('isWithinWindow is inclusive of start and exclusive of end', () => {
    const window = civilDayWindow('2024-01-10', 'UTC')
    expect(isWithinWindow(window.start, window)).toBe(true)
    expect(isWithinWindow(window.end, window)).toBe(false)
    expect(isWithinWindow(new Date('2024-01-10T23:59:59Z'), window)).toBe(true)
  })
})

describe('[shiftDayKey / epoch helpers]', () => {
  it('Given a day at a month boundary, shifting forward crosses the boundary by calendar arithmetic', () => {
    expect(shiftDayKey('2024-01-31', 1)).toBe('2024-02-01')
    expect(shiftDayKey('2024-02-28', 1)).toBe('2024-02-29')
    expect(shiftDayKey('2024-03-01', -1)).toBe('2024-02-29')
  })

  it('epochDayFromDayKey and dayKeyFromEpochDay round-trip', () => {
    expect(dayKeyFromEpochDay(epochDayFromDayKey('2024-07-22'))).toBe('2024-07-22')
  })

  it('consecutive day keys differ by exactly one epoch day', () => {
    expect(epochDayFromDayKey('2024-01-11') - epochDayFromDayKey('2024-01-10')).toBe(1)
  })
})
