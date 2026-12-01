import { describe, expect, it } from 'vitest'
import { innerPlanetHouseArchetypes } from '../inner-planet-house-archetypes'
import { getCopy } from '../../get-copy'
import { getInsightTemplate } from '../../get-template'
import {
  normalizeArchetypeBody,
  stitchInnerPlanetFullByHouse,
} from '../../stitch-composer'
import type { InnerPlanetInSignTemplate } from '../../types'
import { marsInAries, marsInCapricorn } from './mars'
import { mercuryInGemini, mercuryInPisces } from './mercury'
import { venusInCancer, venusInTaurus } from './venus'

const H1_ARCHETYPE =
  ", you may notice how you present yourself to others."

const H2_ARCHETYPE =
  ", you may pay more attention to your money, resources, and sense of security."

const H3_ARCHETYPE =
  ", a message or brief conversation may stay on your mind."

const H4_ARCHETYPE =
  ", home or a family memory may be on your mind."

const H5_ARCHETYPE =
  ", you may want more time to create or do something for pleasure."

const H6_ARCHETYPE =
  ", you may notice a small habit that helps you care for yourself."

const H7_ARCHETYPE =
  ", a close relationship may influence what you want or decide."

const H8_ARCHETYPE =
  ", you may think more about trust, intimacy, or what you share with someone."

const H9_ARCHETYPE =
  ", you may seek ideas or experiences that broaden your view."

const H10_ARCHETYPE =
  ", you may pay more attention to your work and how others see you."

const H11_ARCHETYPE =
  ", friends or a group may influence what you want to do."

const H12_ARCHETYPE =
  ", you may need time alone to understand what you feel or want."

describe('[inner-planet-in-sign Batch C] byte-exact house archetypes', () => {
  const EXPECTED = [
    { house: 1 as const, expected: H1_ARCHETYPE },
    { house: 2 as const, expected: H2_ARCHETYPE },
    { house: 3 as const, expected: H3_ARCHETYPE },
    { house: 4 as const, expected: H4_ARCHETYPE },
    { house: 5 as const, expected: H5_ARCHETYPE },
    { house: 6 as const, expected: H6_ARCHETYPE },
    { house: 7 as const, expected: H7_ARCHETYPE },
    { house: 8 as const, expected: H8_ARCHETYPE },
    { house: 9 as const, expected: H9_ARCHETYPE },
    { house: 10 as const, expected: H10_ARCHETYPE },
    { house: 11 as const, expected: H11_ARCHETYPE },
    { house: 12 as const, expected: H12_ARCHETYPE },
  ] as const

  for (const { house, expected } of EXPECTED) {
    it(`Given inner-planet house archetype H${house}, should match psychologist's refined draft byte-exact`, () => {
      expect(innerPlanetHouseArchetypes[house]?.en).toBe(expected)
    })
  }
})

describe('[inner-planet-in-sign Batch C] composer round-trip — byte-exact stitched outputs', () => {
  it('Given Mercury-in-Gemini × H3, should stitch sign opener + capitalised archetype', () => {
    const expected =
      "With Mercury in Gemini affecting everyday conversations, your thoughts may move quickly. A message or brief conversation may stay on your mind."
    expect(stitchInnerPlanetFullByHouse(mercuryInGemini, 3, 'en')).toBe(expected)
  })

  it('Given Venus-in-Taurus × H2, should stitch sign opener + capitalised archetype', () => {
    const expected =
      "With Venus in Taurus affecting your resources, a simple pleasure may matter more than a big plan. You may pay more attention to your money, resources, and sense of security."
    expect(stitchInnerPlanetFullByHouse(venusInTaurus, 2, 'en')).toBe(expected)
  })

  it('Given Mars-in-Aries × H1, should stitch sign opener + capitalised archetype', () => {
    const expected =
      "With Mars in Aries affecting how you present yourself, you may act quickly today. You may notice how you present yourself to others."
    expect(stitchInnerPlanetFullByHouse(marsInAries, 1, 'en')).toBe(expected)
  })

  it('Given Mars-in-Capricorn × H10, should stitch sign opener + capitalised archetype', () => {
    const expected =
      "With Mars in Capricorn affecting your work, steady effort may appeal more than a quick result. You may pay more attention to your work and how others see you."
    expect(stitchInnerPlanetFullByHouse(marsInCapricorn, 10, 'en')).toBe(expected)
  })

  it('Given Mercury-in-Pisces × H12, should stitch sign opener + capitalised archetype', () => {
    const expected =
      "With Mercury in Pisces, you may know what you mean before you find the words. You may need time alone to understand what you feel or want."
    expect(stitchInnerPlanetFullByHouse(mercuryInPisces, 12, 'en')).toBe(expected)
  })

  it('Given Venus-in-Cancer × H4, should stitch sign opener + capitalised archetype', () => {
    const expected =
      "With Venus in Cancer, familiar people or comforts may appeal. Home or a family memory may be on your mind."
    expect(stitchInnerPlanetFullByHouse(venusInCancer, 4, 'en')).toBe(expected)
  })
})

describe('[inner-planet-in-sign Batch C] composer mechanics', () => {
  it('Given a comma-prefixed archetype, normalizeArchetypeBody should strip the leading `, `', () => {
    const result = normalizeArchetypeBody(', home — the foundation.')
    expect(result?.startsWith(', ')).toBe(false)
    expect(result?.startsWith('Home')).toBe(true)
  })

  it('Given a comma-prefixed archetype, normalizeArchetypeBody should capitalise the first character', () => {
    expect(normalizeArchetypeBody(', arriving — like this.')).toBe('Arriving — like this.')
  })

  it('Given an archetype without leading `, `, normalizeArchetypeBody should return undefined', () => {
    expect(normalizeArchetypeBody('Home — the foundation.')).toBeUndefined()
  })

  it('Given a stitched output, the join between opener and archetype should be exactly one space', () => {
    const stitched = stitchInnerPlanetFullByHouse(mercuryInGemini, 3, 'en')!
    // Family-2 minimal.default openers are em-dash-free self-contained
    // sentences, so the join point is the FIRST period in the stitched
    // string (searching from an em-dash would land inside the archetype's
    // own em-dash instead of the opener boundary).
    const periodIdx = stitched.indexOf('.')
    expect(stitched.charAt(periodIdx + 1)).toBe(' ')
    expect(stitched.charAt(periodIdx + 2)).toMatch(/[A-Z]/)
    expect(stitched.slice(periodIdx + 1)).not.toMatch(/^ {2}/)
  })

  it('Given a stitched output, the body should not contain the leading `, ` connective fragment', () => {
    const stitched = stitchInnerPlanetFullByHouse(marsInAries, 1, 'en')!
    expect(stitched.includes('. , ')).toBe(false)
  })
})

describe('[inner-planet-in-sign Batch C] housesReliable + natalHouse gating', () => {
  it('Given Full tier with housesReliable=false and natalHouse defined, should degrade to sign-only (composer not called)', () => {
    const out = getCopy(mercuryInGemini, 'full', 'en', {
      natalHouse: 3,
      housesReliable: false,
    })
    expect(out).toBe(mercuryInGemini.copy.full?.default?.en)
    expect(out).not.toBe(stitchInnerPlanetFullByHouse(mercuryInGemini, 3, 'en'))
  })

  it('Given Full tier with housesReliable=undefined and natalHouse defined, should degrade to sign-only', () => {
    const out = getCopy(mercuryInGemini, 'full', 'en', { natalHouse: 3 })
    expect(out).toBe(mercuryInGemini.copy.full?.default?.en)
    expect(out).not.toBe(stitchInnerPlanetFullByHouse(mercuryInGemini, 3, 'en'))
  })

  it('Given Full tier with natalHouse=undefined and housesReliable=true, should degrade to sign-only', () => {
    const out = getCopy(mercuryInGemini, 'full', 'en', { housesReliable: true })
    expect(out).toBe(mercuryInGemini.copy.full?.default?.en)
  })

  it('Given Full tier with natalHouse=undefined and housesReliable=undefined, should degrade to sign-only', () => {
    const out = getCopy(mercuryInGemini, 'full', 'en')
    expect(out).toBe(mercuryInGemini.copy.full?.default?.en)
  })

  it('Given Full tier with both housesReliable=true AND natalHouse defined, should return composed string', () => {
    const out = getCopy(mercuryInGemini, 'full', 'en', {
      natalHouse: 3,
      housesReliable: true,
    })
    expect(out).toBeDefined()
    expect(out).toBe(stitchInnerPlanetFullByHouse(mercuryInGemini, 3, 'en'))
  })
})

describe('[inner-planet-in-sign Batch C] composer fallback (no em-dash)', () => {
  const mockTemplate: InnerPlanetInSignTemplate = {
    id: 'inner-planet-mercury-in-aries' as const,
    type: 'inner-planet-in-sign',
    windowClass: 'cycle',
    planet: 'mercury',
    sign: 'aries',
    weight: 0.4,
    cooldownDays: 14,
    copy: {
      full: {
        default: {
          en: 'Mercury runs ahead of itself this week. The everyday voice carries that.',
        },
      },
    },
  }

  it('Given full default copy lacking an em-dash, the composer should still resolve via the first-sentence fallback', () => {
    const out = stitchInnerPlanetFullByHouse(mockTemplate, 1, 'en')
    expect(out).toBe(
      'Mercury runs ahead of itself this week. You may notice how you present yourself to others.',
    )
  })

  it('Given full default copy lacking any period, the composer should return undefined', () => {
    const noPeriodTemplate: InnerPlanetInSignTemplate = {
      ...mockTemplate,
      copy: {
        full: {
          default: { en: 'Mercury runs ahead of itself this week' },
        },
      },
    }
    expect(stitchInnerPlanetFullByHouse(noPeriodTemplate, 1, 'en')).toBeUndefined()
  })

  it('Given a template with no full default authored, the composer should return undefined', () => {
    const emptyTemplate: InnerPlanetInSignTemplate = {
      ...mockTemplate,
      copy: {},
    }
    expect(stitchInnerPlanetFullByHouse(emptyTemplate, 1, 'en')).toBeUndefined()
  })
})

describe('[inner-planet-in-sign Batch C] resolver smoke', () => {
  it('Given Mars-in-Capricorn at Full tier × natalHouse=10 × housesReliable=true, getCopy should return the stitched H10 string', () => {
    const template = getInsightTemplate('inner-planet-mars-in-capricorn')!
    const out = getCopy(template, 'full', 'en', {
      natalHouse: 10,
      housesReliable: true,
    })
    const expected =
      "With Mars in Capricorn affecting your work, steady effort may appeal more than a quick result. You may pay more attention to your work and how others see you."
    expect(out).toBe(expected)
  })
})
