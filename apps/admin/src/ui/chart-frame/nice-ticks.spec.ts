import { describe, expect, it } from 'vitest'
import { niceTicks } from './nice-ticks'

describe('[nice ticks]', () => {
  it('Given a small currency maximum, should step in round amounts that cover it', () => {
    expect(niceTicks(0.2203, 4)).toEqual([0, 0.1, 0.2, 0.3])
    expect(niceTicks(0.18, 4)).toEqual([0, 0.05, 0.1, 0.15, 0.2])
  })

  it('Given a maximum on a step, should end on it', () => {
    expect(niceTicks(4, 4)).toEqual([0, 1, 2, 3, 4])
  })

  it('Given nothing to show, should keep only the baseline', () => {
    expect(niceTicks(0, 4)).toEqual([0])
  })
})
