import { describe, expect, it } from 'vitest'
import { localDayKeyOf } from './use-local-day-range'

describe('[localDayKeyOf]', () => {
  it('Given a Madrid day, should name the civil date the server would store', () => {
    expect(localDayKeyOf({ from: '2026-10-08T22:00:00.000Z', to: '2026-10-09T22:00:00.000Z' })).toBe(
      '2026-10-09',
    )
  })

  it('Given a São Paulo day, should name the civil date the server would store', () => {
    expect(localDayKeyOf({ from: '2026-10-09T03:00:00.000Z', to: '2026-10-10T03:00:00.000Z' })).toBe(
      '2026-10-09',
    )
  })

  it('Given a UTC+13 day, should agree with the key the server stores even where it trails the civil date', () => {
    expect(localDayKeyOf({ from: '2026-10-08T11:00:00.000Z', to: '2026-10-09T11:00:00.000Z' })).toBe(
      '2026-10-08',
    )
  })

  it('Given a 23-hour daylight-saving day, should still name that day', () => {
    expect(localDayKeyOf({ from: '2026-03-28T23:00:00.000Z', to: '2026-03-29T22:00:00.000Z' })).toBe(
      '2026-03-29',
    )
  })
})
