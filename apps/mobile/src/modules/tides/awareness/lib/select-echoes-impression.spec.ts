import { describe, expect, it } from 'vitest'
import { type Models } from '@tides/models'
import { selectEchoesImpression } from './select-echoes-impression'

const impression = (key: string, state: Models.AwarenessImpressionState = 'unverified'): Models.AwarenessImpression => ({
  key,
  sentence: { template: 'shift.heavier' },
  evidence: { count: 3, since: '2026-10-01' },
  state,
  group: 'shifting',
})

const view = (overrides: Partial<Models.AwarenessView>): Models.AwarenessView => ({
  impressions: [],
  setAside: [],
  echoes: null,
  enabled: true,
  consent: 'granted',
  offerable: true,
  ...overrides,
})

describe('[selectEchoesImpression]', () => {
  it('Given no view, should show no card', () => {
    expect(selectEchoesImpression(null)).toBeNull()
    expect(selectEchoesImpression(undefined)).toBeNull()
  })

  it('Given no pick today, should show no card', () => {
    expect(selectEchoesImpression(view({ impressions: [impression('a')], echoes: null }))).toBeNull()
  })

  it('Given the pick is among the impressions, should show that impression', () => {
    const picked = impression('b')

    expect(
      selectEchoesImpression(view({ impressions: [impression('a'), picked], echoes: { key: 'b' } })),
    ).toBe(picked)
  })

  it('Given the pick is not among the impressions, should show no card', () => {
    expect(
      selectEchoesImpression(view({ impressions: [impression('a')], echoes: { key: 'gone' } })),
    ).toBeNull()
  })

  it('Given the pick was set aside, should show no card', () => {
    expect(
      selectEchoesImpression(
        view({ setAside: [impression('a', 'set-aside')], echoes: { key: 'a' } }),
      ),
    ).toBeNull()
  })

  it('Given the pick was confirmed today, should still show it, inked', () => {
    const confirmed = impression('a', 'confirmed')

    expect(selectEchoesImpression(view({ impressions: [confirmed], echoes: { key: 'a' } }))).toBe(confirmed)
  })

  it('Given the pick sits among the impressions but is set aside, should show no card', () => {
    expect(
      selectEchoesImpression(view({ impressions: [impression('a', 'set-aside')], echoes: { key: 'a' } })),
    ).toBeNull()
  })

  it('Given withdrawn consent or a disabled layer, should show no card', () => {
    const base = { impressions: [impression('a')], echoes: { key: 'a' } }

    expect(selectEchoesImpression(view({ ...base, consent: 'withdrawn' }))).toBeNull()
    expect(selectEchoesImpression(view({ ...base, enabled: false }))).toBeNull()
  })

  it('Given two impressions and a pick, should return only the pick', () => {
    const picked = impression('b')

    expect(selectEchoesImpression(view({ impressions: [impression('a'), picked], echoes: { key: 'b' } }))).toBe(picked)
  })
})
