import { describe, expect, it } from 'vitest'
import type { AdminActivationBucketRow } from '../repositories/admin-growth.repository'
import { ACTIVATION_CAPS, activationSteps } from './_activation'

const bucket = (
  onboarded: boolean,
  entries: number,
  days: number,
  users = 1,
): AdminActivationBucketRow => ({ onboarded, entries, days, users })

const countsOf = (buckets: AdminActivationBucketRow[]) =>
  activationSteps(buckets).map((step) => [step.step, step.count])

describe('[activationSteps]', () => {
  it('Given the caps, should cap entries at the seventh check-in and days at the second day', () => {
    expect(ACTIVATION_CAPS).toEqual({ entries: 7, days: 2 })
  })

  it('Given one person per stage, should count each step as everyone who reached at least it', () => {
    expect(
      countsOf([
        bucket(false, 0, 0),
        bucket(true, 0, 0),
        bucket(true, 1, 1),
        bucket(true, 2, 2),
        bucket(true, 7, 2),
      ]),
    ).toEqual([
      ['signed-up', 5],
      ['onboarded', 4],
      ['first-check-in', 3],
      ['second-day', 2],
      ['seventh-check-in', 1],
    ])
  })

  it('Given a single check-in day, should stop before the second day however many entries it holds', () => {
    expect(countsOf([bucket(true, 7, 1)]).slice(3)).toEqual([
      ['second-day', 0],
      ['seventh-check-in', 0],
    ])
  })

  it('Given exactly two days, should reach the second day', () => {
    expect(countsOf([bucket(true, 2, 2)])[3]).toEqual(['second-day', 1])
  })

  it('Given six check-ins over two days, should stop before the seventh check-in', () => {
    expect(countsOf([bucket(true, 6, 2)])[4]).toEqual(['seventh-check-in', 0])
  })

  it('Given exactly seven check-ins over two days, should reach the seventh check-in', () => {
    expect(countsOf([bucket(true, 7, 2)])[4]).toEqual(['seventh-check-in', 1])
  })

  it('Given check-ins from someone never onboarded, should count them only as signed up', () => {
    expect(countsOf([bucket(false, 7, 2, 3)])).toEqual([
      ['signed-up', 3],
      ['onboarded', 0],
      ['first-check-in', 0],
      ['second-day', 0],
      ['seventh-check-in', 0],
    ])
  })

  it('Given step counts, should convert against the previous step and never divide by zero', () => {
    const steps = activationSteps([bucket(true, 1, 1, 3), bucket(false, 0, 0, 1)])

    expect(steps.map((step) => step.conversionPct)).toEqual([null, 75, 100, 0, null])
  })
})
