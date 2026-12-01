import { describe, expect, it } from 'vitest'
import { isStale, oldestSyncTime, stampReceipt, syncTimeOf } from './sync-time'

describe('[sync time]', () => {
  it('Given a response carrying asOf, should use the server time over the receipt', () => {
    const response = stampReceipt(
      { asOf: '2026-10-19T12:00:00.000Z' },
      new Date('2026-10-19T12:01:00.000Z'),
    )
    expect(syncTimeOf(response)).toBe('2026-10-19T12:00:00.000Z')
  })

  it('Given a legacy response with no asOf, should fall back to when it was received', () => {
    const response = stampReceipt({ rows: [] }, new Date('2026-10-19T12:01:00.000Z'))
    expect(syncTimeOf(response)).toBe('2026-10-19T12:01:00.000Z')
  })

  it('Given nothing loaded or an unstamped object, should know no sync time', () => {
    expect(syncTimeOf(undefined)).toBeNull()
    expect(syncTimeOf({ rows: [] })).toBeNull()
  })

  it('Given several sync times, should pick the oldest and ignore the unknown', () => {
    expect(
      oldestSyncTime([null, '2026-10-19T12:05:00.000Z', '2026-10-19T11:58:00.000Z', null]),
    ).toBe('2026-10-19T11:58:00.000Z')
    expect(oldestSyncTime([null])).toBeNull()
  })

  it('Given data two minutes old or more, should call it stale', () => {
    const now = new Date('2026-10-19T12:02:00.000Z')
    expect(isStale('2026-10-19T12:00:00.000Z', now)).toBe(true)
    expect(isStale('2026-10-19T12:00:01.000Z', now)).toBe(false)
    expect(isStale(null, now)).toBe(false)
  })
})
