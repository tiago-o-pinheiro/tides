import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { type Models } from '@tides/models'
import { isCapturedToday } from './is-captured-today'

const NOW = new Date('2026-09-01T21:00:00Z')

const entryAt = (capturedAt: string): Models.MoodEntry =>
  ({ capturedAt }) as Models.MoodEntry

describe('[isCapturedToday]', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given no entry, should report false', () => {
    expect(isCapturedToday(null)).toBe(false)
  })

  it('Given an entry captured earlier on the same local day, should report true', () => {
    const sameDay = new Date(NOW)
    sameDay.setHours(1, 0, 0, 0)

    expect(isCapturedToday(entryAt(sameDay.toISOString()))).toBe(true)
  })

  it('Given an entry captured the previous local day, should report false', () => {
    const yesterday = new Date(NOW)
    yesterday.setDate(yesterday.getDate() - 1)

    expect(isCapturedToday(entryAt(yesterday.toISOString()))).toBe(false)
  })

  it('Given an unparseable capture time, should report false rather than throw', () => {
    expect(isCapturedToday(entryAt('not-a-date'))).toBe(false)
  })
})
