import { describe, expect, it, vi } from 'vitest'
vi.mock('react-native-reanimated', () => ({
  Easing: new Proxy({}, { get: () => () => ({}) }),
}))

import { readingWaitNextStageInMs, readingWaitStageOf } from './reading-wait-stage'

describe('[readingWaitStageOf]', () => {
  it.each([
    [0, 0],
    [7_999, 0],
    [8_000, 1],
    [24_999, 1],
    [25_000, 2],
    [119_999, 2],
    [120_000, 3],
    [Number.POSITIVE_INFINITY, 3],
  ])('Given %d ms elapsed, should be stage %d', (elapsed, stage) => {
    expect(readingWaitStageOf(elapsed)).toBe(stage)
  })
})

describe('[readingWaitNextStageInMs]', () => {
  it('Given a point inside a stage, should return the time to the next threshold', () => {
    expect(readingWaitNextStageInMs(0)).toBe(8_000)
    expect(readingWaitNextStageInMs(8_000)).toBe(17_000)
    expect(readingWaitNextStageInMs(100_000)).toBe(20_000)
  })

  it('Given the last stage, should return null', () => {
    expect(readingWaitNextStageInMs(120_000)).toBeNull()
  })
})
