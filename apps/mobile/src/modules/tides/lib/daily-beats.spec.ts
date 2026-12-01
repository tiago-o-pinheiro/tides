import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { PersistedDailyBeats } from '../../../core/services/cache'

const mocks = vi.hoisted(() => {
  let stored: PersistedDailyBeats | null = null
  return {
    read: vi.fn((): PersistedDailyBeats | null => stored),
    write: vi.fn((next: PersistedDailyBeats) => {
      stored = next
    }),
    reset: () => {
      stored = null
    },
  }
})

vi.mock('../../../core/services/cache', () => ({
  dailyBeatsCache: { read: mocks.read, write: mocks.write },
}))

const { claimHeldCommitBeat, claimDayLineReveal } = await import('./daily-beats')

describe('[daily beats]', () => {
  beforeEach(() => {
    mocks.reset()
    vi.clearAllMocks()
  })

  it('Given no stored day, when the day-line reveal is claimed, should grant it once', () => {
    expect(claimDayLineReveal('2026-07-25')).toBe(true)
    expect(claimDayLineReveal('2026-07-25')).toBe(false)
  })

  it('Given a claim for yesterday, when a new local day arrives, should grant it again', () => {
    claimDayLineReveal('2026-07-24')

    expect(claimDayLineReveal('2026-07-25')).toBe(true)
  })

  it('Given the day-line reveal was claimed, when the commit beat is claimed, should be independent', () => {
    claimDayLineReveal('2026-07-25')

    expect(claimHeldCommitBeat('2026-07-25')).toBe(true)
    expect(claimDayLineReveal('2026-07-25')).toBe(false)
  })

  it('Given both beats claimed today, should keep both days on the same record', () => {
    claimDayLineReveal('2026-07-25')
    claimHeldCommitBeat('2026-07-25')

    expect(mocks.read()).toEqual({
      skyNoteRevealedDay: '2026-07-25',
      heldCommitBeatDay: '2026-07-25',
    })
  })
})
