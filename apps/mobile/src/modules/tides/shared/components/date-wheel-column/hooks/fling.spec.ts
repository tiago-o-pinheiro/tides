import { describe, expect, it } from 'vitest'
import {
  computeFlingTargetIdx,
  computeStepTargetIdx,
  isFling,
  FLING_VELOCITY_THRESHOLD,
  MAX_DETENTS_PER_FLING,
} from './fling'


describe('[isFling]', () => {
  it('Given a velocity below the threshold, should not register as a fling', () => {
    expect(isFling(FLING_VELOCITY_THRESHOLD - 0.01)).toBe(false)
    expect(isFling(0)).toBe(false)
    expect(isFling(-(FLING_VELOCITY_THRESHOLD - 0.01))).toBe(false)
  })

  it('Given a velocity at or above the threshold, should register as a fling in either direction', () => {
    expect(isFling(FLING_VELOCITY_THRESHOLD)).toBe(true)
    expect(isFling(2.4)).toBe(true)
    expect(isFling(-0.9)).toBe(true)
  })
})

describe('[computeFlingTargetIdx]', () => {
  it('Given a firm flick, should move a bounded number of detents in the fling direction', () => {
    expect(
      computeFlingTargetIdx({
        directionalVelocity: 1.5,
        dragStartIdx: 40,
        length: 100,
      }),
    ).toBe(46)
    expect(
      computeFlingTargetIdx({
        directionalVelocity: -1.5,
        dragStartIdx: 40,
        length: 100,
      }),
    ).toBe(34)
  })

  it('Given a hard fling, should cap forward travel at MAX_DETENTS_PER_FLING', () => {
    expect(
      computeFlingTargetIdx({
        directionalVelocity: 50,
        dragStartIdx: 0,
        length: 100,
      }),
    ).toBe(MAX_DETENTS_PER_FLING)
  })

  it('Given a hard fling downward, should cap backward travel at MAX_DETENTS_PER_FLING', () => {
    expect(
      computeFlingTargetIdx({
        directionalVelocity: -50,
        dragStartIdx: 50,
        length: 100,
      }),
    ).toBe(50 - MAX_DETENTS_PER_FLING)
  })

  it('Given a fling near the end of the range, should clamp to the last index', () => {
    expect(
      computeFlingTargetIdx({
        directionalVelocity: 50,
        dragStartIdx: 95,
        length: 100,
      }),
    ).toBe(99)
  })

  it('Given a fling near the start of the range, should clamp to the first index', () => {
    expect(
      computeFlingTargetIdx({
        directionalVelocity: -50,
        dragStartIdx: 5,
        length: 100,
      }),
    ).toBe(0)
  })

  it('Given the 972-day overshoot scenario, should never travel more than the cap', () => {
    const target = computeFlingTargetIdx({
      directionalVelocity: 200,
      dragStartIdx: 15,
      length: 366,
    })
    expect(target - 15).toBeLessThanOrEqual(MAX_DETENTS_PER_FLING)
    expect(target).toBe(27)
  })
})

describe('[computeStepTargetIdx]', () => {
  it('Given an increment, should move one index forward', () => {
    expect(computeStepTargetIdx(10, 1, 24)).toBe(11)
  })

  it('Given a decrement, should move one index backward', () => {
    expect(computeStepTargetIdx(10, -1, 24)).toBe(9)
  })

  it('Given an increment at the last index, should clamp to the last index', () => {
    expect(computeStepTargetIdx(23, 1, 24)).toBe(23)
  })

  it('Given a decrement at the first index, should clamp to the first index', () => {
    expect(computeStepTargetIdx(0, -1, 24)).toBe(0)
  })
})
