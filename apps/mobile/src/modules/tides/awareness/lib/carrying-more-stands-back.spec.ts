import { describe, expect, it } from 'vitest'
import { type Models } from '@tides/models'
import { carryingMoreStandsBack } from './carrying-more-stands-back'

const impression = (
  sentence: Models.AwarenessSentence,
  state: Models.AwarenessImpressionState = 'unverified',
): Models.AwarenessImpression => ({
  key: JSON.stringify(sentence),
  sentence,
  evidence: { count: 3, since: '2026-10-01' },
  state,
  group: 'shifting',
})

const view = (
  impressions: Models.AwarenessImpression[],
  setAside: Models.AwarenessImpression[] = [],
): Models.AwarenessView => ({ impressions, setAside, echoes: null, enabled: true, consent: 'granted', offerable: true })

describe('[carryingMoreStandsBack]', () => {
  it('Given no view, should not stand back', () => {
    expect(carryingMoreStandsBack(null)).toBe(false)
  })

  it('Given a heavier shift on the page, should stand back', () => {
    expect(carryingMoreStandsBack(view([impression({ template: 'shift.heavier' })]))).toBe(true)
  })

  it('Given a confirmed heavier shift, should still stand back', () => {
    expect(
      carryingMoreStandsBack(view([impression({ template: 'shift.heavier' }, 'confirmed')])),
    ).toBe(true)
  })

  it('Given the heavier shift was set aside, should bring the recap back', () => {
    expect(
      carryingMoreStandsBack(view([], [impression({ template: 'shift.heavier' }, 'set-aside')])),
    ).toBe(false)
  })

  it('Given the switch is off, should not stand back even for a held heavier shift', () => {
    expect(
      carryingMoreStandsBack({
        ...view([impression({ template: 'shift.heavier' })]),
        enabled: false,
      }),
    ).toBe(false)
  })

  it('Given a lighter shift only, should not stand back', () => {
    expect(carryingMoreStandsBack(view([impression({ template: 'shift.lighter' })]))).toBe(false)
  })

  it('Given another heavier-sounding impression, should not stand back for it', () => {
    expect(
      carryingMoreStandsBack(
        view([impression({ template: 'theme-mood.heavier', theme: 'work' })]),
      ),
    ).toBe(false)
  })
})
