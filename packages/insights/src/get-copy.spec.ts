import { describe, expect, it } from 'vitest'
import { getCopy } from './get-copy'
import { getInsightTemplate } from './get-template'

describe('getCopy full-only catalog resolution', () => {
  it.each([
    ['seasonal-sun-gemini', { windowPhase: 'mid' }],
    ['inner-planet-mercury-in-gemini', {}],
    ['transit-aspect-sun-moon-conjunction', { phase: 'applying' }],
    ['lunar-event-new-moon-on-natal-sun', {}],
    ['current-moon-mood-aries', {}],
    ['mercury-retrograde-mid-rx', {}],
  ] as const)('resolves full %s copy', (id, options) => {
    const template = getInsightTemplate(id)
    expect(template).toBeDefined()
    expect(getCopy(template!, 'full', 'en', options)).toBeTruthy()
  })

  it('composes full seasonal and inner-planet house context', () => {
    const seasonal = getInsightTemplate('seasonal-sun-gemini')!
    const inner = getInsightTemplate('inner-planet-mercury-in-gemini')!
    expect(
      getCopy(seasonal, 'full', 'en', { windowPhase: 'mid', natalHouse: 5 }),
    ).toBeTruthy()
    expect(
      getCopy(inner, 'full', 'en', {
        natalHouse: 3,
        housesReliable: true,
      }),
    ).toBeTruthy()
  })

  it.each(['half', 'minimal'] as const)(
    'accepts historical %s values but never resolves active copy',
    (tier) => {
      const template = getInsightTemplate('current-moon-mood-aries')!
      expect(getCopy(template, tier, 'en')).toBeUndefined()
    },
  )
})
