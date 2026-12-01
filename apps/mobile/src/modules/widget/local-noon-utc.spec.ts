import { describe, expect, it } from 'vitest'
import { localNoonUtc } from './local-noon-utc'

const wallClock = (instant: Date, timeZone: string): string =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(instant)

describe('[localNoonUtc]', () => {
  it('Given UTC, noon is the same UTC instant', () => {
    expect(localNoonUtc('2026-08-07', 'UTC').toISOString()).toBe('2026-08-07T12:00:00.000Z')
  })

  it('Given a non-transition winter day in Madrid (CET, +1), noon is 11:00 UTC', () => {
    expect(localNoonUtc('2026-01-10', 'Europe/Madrid').toISOString()).toBe('2026-01-10T11:00:00.000Z')
  })

  it('Given a non-transition summer day in Madrid (CEST, +2), noon is 10:00 UTC', () => {
    expect(localNoonUtc('2026-07-10', 'Europe/Madrid').toISOString()).toBe('2026-07-10T10:00:00.000Z')
  })

  it('Given the Europe/Madrid spring-forward day (2026-03-29), should land on genuine 12:00 local wall-clock time', () => {
    const instant = localNoonUtc('2026-03-29', 'Europe/Madrid')
    expect(instant.toISOString()).toBe('2026-03-29T10:00:00.000Z')
    expect(wallClock(instant, 'Europe/Madrid')).toBe('12:00:00')
  })

  it('Given the Europe/Madrid fall-back day (2026-10-25), should land on genuine 12:00 local wall-clock time', () => {
    const instant = localNoonUtc('2026-10-25', 'Europe/Madrid')
    expect(instant.toISOString()).toBe('2026-10-25T11:00:00.000Z')
    expect(wallClock(instant, 'Europe/Madrid')).toBe('12:00:00')
  })

  it('Given a negative-offset zone (Sao Paulo, -3), noon is three hours later in UTC', () => {
    expect(localNoonUtc('2026-01-10', 'America/Sao_Paulo').toISOString()).toBe('2026-01-10T15:00:00.000Z')
  })
})
