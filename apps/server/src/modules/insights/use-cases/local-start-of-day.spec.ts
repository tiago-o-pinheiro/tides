import { describe, it, expect } from 'vitest'
import { localStartOfDay, localCivilDate, localCivilDayKey } from './compute-current-insights.use-case'

const isoToDate = (s: string): Date => new Date(s)

describe('[localStartOfDay] hour-aligned zones', () => {
  it('Given a Madrid summer afternoon (CEST = UTC+2), should return the prior UTC midnight - 2h (= 22:00 UTC the previous day)', () => {
    const reference = isoToDate('2025-07-15T16:00:00Z')
    const result = localStartOfDay(reference, 40.4168, -3.7038)
    expect(result.toISOString()).toBe('2025-07-14T22:00:00.000Z')
  })

  it('Given a Madrid winter afternoon (CET = UTC+1), should return the prior UTC midnight - 1h', () => {
    const reference = isoToDate('2025-01-15T16:00:00Z')
    const result = localStartOfDay(reference, 40.4168, -3.7038)
    expect(result.toISOString()).toBe('2025-01-14T23:00:00.000Z')
  })

  it('Given a São Paulo afternoon (BRT = UTC-3, no DST in 2025+), should return the same local midnight + 3h', () => {
    const reference = isoToDate('2025-07-15T18:00:00Z')
    const result = localStartOfDay(reference, -23.5505, -46.6333)
    expect(result.toISOString()).toBe('2025-07-15T03:00:00.000Z')
  })
})

describe('[localStartOfDay] half-hour and quarter-hour zones', () => {
  it('Given a Kolkata morning (IST = UTC+5:30), should return local midnight at 18:30 UTC the prior day', () => {
    const reference = isoToDate('2025-07-15T09:00:00Z')
    const result = localStartOfDay(reference, 22.5726, 88.3639)
    expect(result.toISOString()).toBe('2025-07-14T18:30:00.000Z')
  })

  it('Given a Kathmandu morning (NPT = UTC+5:45), should resolve the quarter-hour offset', () => {
    const reference = isoToDate('2025-07-15T09:00:00Z')
    const result = localStartOfDay(reference, 27.7172, 85.324)
    expect(result.toISOString()).toBe('2025-07-14T18:15:00.000Z')
  })
})

describe('[localStartOfDay] DST transitions', () => {
  it('Given a New York afternoon on the spring-forward day (2026-03-08, EST→EDT), should return the local midnight before the jump (= 05:00 UTC the same day)', () => {
    const reference = isoToDate('2026-03-08T18:00:00Z')
    const result = localStartOfDay(reference, 40.7128, -74.006)
    expect(result.toISOString()).toBe('2026-03-08T05:00:00.000Z')
  })

  it('Given a Madrid afternoon on the spring-forward day (2026-03-29, CET→CEST), should return the local midnight before the jump (= 23:00 UTC the previous day)', () => {
    const reference = isoToDate('2026-03-29T14:00:00Z')
    const result = localStartOfDay(reference, 40.4168, -3.7038)
    expect(result.toISOString()).toBe('2026-03-28T23:00:00.000Z')
  })
})

describe('[localCivilDate] local civil calendar date', () => {
  it('Given a Madrid instant near local midnight (+2, the UTC date is the prior day), should return the local civil date, not the UTC date', () => {
    const reference = isoToDate('2026-06-30T22:30:00Z')
    expect(localCivilDate(reference, 40.4168, -3.7038)).toEqual({
      year: 2026,
      month: 7,
      day: 1,
    })
  })

  it('Given a null location, should fall back to the UTC civil date', () => {
    const reference = isoToDate('2026-06-30T22:30:00Z')
    expect(localCivilDate(reference, null, null)).toEqual({
      year: 2026,
      month: 6,
      day: 30,
    })
  })
})

describe('[localCivilDayKey] civil-day key derived from the local calendar date', () => {
  it('Given Madrid summer (CEST = UTC+2) just after local midnight, should key to the local day, not the UTC day before it', () => {
    const reference = isoToDate('2026-07-17T22:30:00Z')
    expect(localCivilDayKey(reference, 40.4168, -3.7038)).toBe('2026-07-18')
  })

  it('Given Madrid summer (CEST = UTC+2) just before local midnight, should key to the same local day', () => {
    const reference = isoToDate('2026-07-18T21:30:00Z')
    expect(localCivilDayKey(reference, 40.4168, -3.7038)).toBe('2026-07-18')
  })

  it('Given a UTC-5 zone (Bogotá, no DST) where the UTC day has already rolled over, should key to the local day, not the UTC day', () => {
    const reference = isoToDate('2026-07-18T02:00:00Z')
    expect(localCivilDayKey(reference, 4.711, -74.0721)).toBe('2026-07-17')
  })

  it('Given a null location (no timezone available), should fall back to the UTC civil day, unchanged', () => {
    const reference = isoToDate('2026-07-18T14:00:00Z')
    expect(localCivilDayKey(reference, null, null)).toBe('2026-07-18')
  })
})

describe('[localStartOfDay] missing location', () => {
  it('Given null lat or null lng, should return UTC start-of-day', () => {
    const reference = isoToDate('2025-07-15T13:45:00Z')
    expect(localStartOfDay(reference, null, null).toISOString()).toBe(
      '2025-07-15T00:00:00.000Z',
    )
    expect(localStartOfDay(reference, 40.0, null).toISOString()).toBe(
      '2025-07-15T00:00:00.000Z',
    )
    expect(localStartOfDay(reference, null, -3.0).toISOString()).toBe(
      '2025-07-15T00:00:00.000Z',
    )
  })
})

describe('[localStartOfDay / localCivilDate / localCivilDayKey] client-timezone fallback tier', () => {
  it('Given no lat/lng but a valid client IANA zone, should resolve the civil day from that zone rather than UTC', () => {
    const reference = isoToDate('2025-07-15T18:00:00Z')
    expect(localStartOfDay(reference, null, null, 'America/Sao_Paulo').toISOString()).toBe(
      '2025-07-15T03:00:00.000Z',
    )
    expect(localCivilDate(reference, null, null, 'America/Sao_Paulo')).toEqual({
      year: 2025,
      month: 7,
      day: 15,
    })
    expect(localCivilDayKey(reference, null, null, 'America/Sao_Paulo')).toBe('2025-07-15')
  })

  it('Given a saved lat/lng AND a client zone, should ignore the client zone — the saved location always wins', () => {
    const reference = isoToDate('2025-07-15T16:00:00Z')
    const withZone = localStartOfDay(reference, 40.4168, -3.7038, 'America/Sao_Paulo')
    const withoutZone = localStartOfDay(reference, 40.4168, -3.7038)
    expect(withZone.toISOString()).toBe(withoutZone.toISOString())
    expect(withZone.toISOString()).toBe('2025-07-14T22:00:00.000Z')
  })

  it('Given no lat/lng and an invalid/malformed client zone string, should fall back to UTC start-of-day rather than throw', () => {
    const reference = isoToDate('2025-07-15T13:45:00Z')
    expect(() => localStartOfDay(reference, null, null, 'not/a-real-zone')).not.toThrow()
    expect(localStartOfDay(reference, null, null, 'not/a-real-zone').toISOString()).toBe(
      '2025-07-15T00:00:00.000Z',
    )
  })

  it('Given no lat/lng and no client zone (old-client shape), should keep the exact prior UTC fallback', () => {
    const reference = isoToDate('2025-07-15T13:45:00Z')
    expect(localStartOfDay(reference, null, null).toISOString()).toBe(
      localStartOfDay(reference, null, null, undefined).toISOString(),
    )
  })
})
