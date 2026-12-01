import { describe, expect, it } from 'vitest'
import { isCarryingMore } from './is-carrying-more'

const NOW = new Date(2026, 2, 15, 12, 0, 0)
const DAY_MS = 86_400_000

const history = (pairs: readonly (readonly [number, number])[]) =>
  pairs.map(([age, moodSlot]) => ({
    id: `age-${age}`,
    capturedAt: new Date(NOW.getTime() - age * DAY_MS).toISOString(),
    moodSlot,
  }))

describe('[isCarryingMore]', () => {
  it('Given a sustained heavier fortnight, should be true', () => {
    expect(
      isCarryingMore(
        history([[0.5, 3], [2, 3], [4, 4], [6, 3], [8, 3], [10, 3], [12, 4], [15, 1], [17, 1], [19, 2], [21, 1], [23, 0], [25, 1], [27, 1]]),
        NOW,
      ),
    ).toBe(true)
  })

  it('Given three heavier days against three lighter ones, should be false', () => {
    expect(isCarryingMore(history([[1, 3], [2, 3], [3, 3], [20, 0], [22, 0], [24, 1]]), NOW)).toBe(false)
  })

  it('Given a latest week that reverts, should be false', () => {
    expect(
      isCarryingMore(
        history([[1, 1], [3, 1], [5, 1], [8, 4], [9, 3], [10, 4], [11, 4], [12, 4], [15, 1], [17, 1], [19, 1], [21, 0], [23, 1], [25, 1]]),
        NOW,
      ),
    ).toBe(false)
  })

  it('Given a lighter shift, should be false', () => {
    expect(
      isCarryingMore(
        history([[0.5, 0], [2, 1], [4, 0], [6, 1], [8, 0], [10, 1], [12, 0], [15, 3], [17, 3], [19, 4], [21, 3], [23, 4], [25, 3], [27, 3]]),
        NOW,
      ),
    ).toBe(false)
  })

  it('Given no entries, should be false', () => {
    expect(isCarryingMore([], NOW)).toBe(false)
  })
})
