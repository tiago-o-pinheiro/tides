import { describe, expect, it } from 'vitest'
import { type Models } from '@tides/models'
import { selectYouImpression } from './select-you-impression'

const impression = (key: string, state: Models.AwarenessImpressionState): Models.AwarenessImpression => ({
  key,
  sentence: { template: 'shift.heavier' },
  evidence: { count: 3, since: '2026-10-01' },
  state,
  group: 'shifting',
})

const view = (impressions: readonly Models.AwarenessImpression[]): Models.AwarenessView => ({
  impressions: [...impressions],
  setAside: [],
  echoes: null,
  enabled: true,
  consent: 'granted',
  offerable: true,
})

describe('[selectYouImpression]', () => {
  it('Given no view, should show nothing', () => {
    expect(selectYouImpression(null)).toBeNull()
    expect(selectYouImpression(undefined)).toBeNull()
  })

  it('Given no impressions, should show nothing', () => {
    expect(selectYouImpression(view([]))).toBeNull()
  })

  it('Given a confirmed one before an unverified one, should pick the unverified', () => {
    expect(selectYouImpression(view([impression('a', 'confirmed'), impression('b', 'unverified')]))?.key).toBe('b')
  })

  it('Given two unverified, should pick the first', () => {
    expect(selectYouImpression(view([impression('a', 'unverified'), impression('b', 'unverified')]))?.key).toBe('a')
  })

  it('Given only confirmed ones, should pick the first', () => {
    expect(selectYouImpression(view([impression('a', 'confirmed'), impression('b', 'confirmed')]))?.key).toBe('a')
  })

  it('Given only set-aside ones, should show nothing', () => {
    expect(selectYouImpression(view([impression('a', 'set-aside')]))).toBeNull()
  })
})
