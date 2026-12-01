import { describe, expect, it } from 'vitest'
import { aspectHouseOverlay } from '../aspect-house-overlay'
import { getCopy } from '../../get-copy'
import { composeAspectHouseOverlay } from '../../stitch-composer'
import type { HouseNumber, TransitAspectToNatalTemplate } from '../../types'
import { transitAspectMercurySunSextile } from './mercury-sun'
import { transitAspectMoonMercuryConjunction } from './moon-mercury'
import { transitAspectMoonAscConjunction } from './moon-asc'
import { transitAspectSunAscConjunction } from './sun-asc'
import { transitAspectSunMercuryConjunction } from './sun-mercury'
import {
  transitAspectSunMoonConjunction,
  transitAspectSunMoonSquare,
  transitAspectSunMoonTrine,
} from './sun-moon'

const H1_OVERLAY =
  "You may notice it in how you present yourself to others."
const H2_OVERLAY =
  "You may notice it in your money, resources, or sense of security."
const H3_OVERLAY =
  "You may notice it in a message or a short conversation."
const H4_OVERLAY =
  "You may notice it at home or in a family memory."
const H5_OVERLAY =
  "You may notice it in something you create or do for pleasure."
const H6_OVERLAY =
  "You may notice it in your routines or how you care for your body."
const H7_OVERLAY =
  "You may notice it in a close relationship."
const H8_OVERLAY =
  "You may notice it in trust, intimacy, or what you share with someone."
const H9_OVERLAY =
  "You may notice it in your ideas, beliefs, or desire to learn."
const H10_OVERLAY =
  "You may notice it at work or in how others see you."
const H11_OVERLAY =
  "You may notice it in a friendship or a group you belong to."
const H12_OVERLAY =
  "You may notice it when you rest, dream, or spend time alone."

const OVERLAYS_BY_HOUSE: Record<HouseNumber, string> = {
  1: H1_OVERLAY,
  2: H2_OVERLAY,
  3: H3_OVERLAY,
  4: H4_OVERLAY,
  5: H5_OVERLAY,
  6: H6_OVERLAY,
  7: H7_OVERLAY,
  8: H8_OVERLAY,
  9: H9_OVERLAY,
  10: H10_OVERLAY,
  11: H11_OVERLAY,
  12: H12_OVERLAY,
}

const SUN_MOON_AXIS_APPLYING_BODY =
  "The Sun is approaching your Moon this week. How you present yourself and what you feel may come together. Have you noticed any change between what you do and what you feel?"

const SUN_MERCURY_AXIS_APPLYING_BODY =
  "The Sun is nearing a strong angle with your Mercury this week. There may be more overlap or contrast between how you present yourself and what you say. You may speak more plainly than intended. What's been waiting to be said this week?"

const MOON_MERCURY_AXIS_APPLYING_BODY =
  "The Moon is nearing a strong angle with your Mercury today. There may be more overlap or contrast between how you feel and what you say. You may say how you feel before planning to. Is there a feeling you want to put into words today?"

const MERCURY_SUN_FLOW_APPLYING_BODY =
  "Mercury is approaching an easy angle with your Sun today. What you say and how you present yourself may work together more easily. It may be easier to describe yourself honestly. What's felt easy to say about yourself today that usually takes more effort?"

describe('[catalog/aspect-house-overlay] authored data', () => {
  it('Given the catalog map, every house 1..12 should hold the authored EN string verbatim', () => {
    const houses: HouseNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
    for (const h of houses) {
      expect(aspectHouseOverlay[h]?.en).toBe(OVERLAYS_BY_HOUSE[h])
    }
  })

  it('Given the catalog map, all 12 houses should be authored', () => {
    const houses: HouseNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
    for (const h of houses) {
      expect(aspectHouseOverlay[h]).toBeDefined()
      expect(typeof aspectHouseOverlay[h]?.en).toBe('string')
    }
  })
})

describe('[composeAspectHouseOverlay] append mechanics — Full + reliable + house', () => {
  it('Given a body and Full tier with housesReliable + every house h, the composer should return body + " " + overlay[h] byte-exact', () => {
    const houses: HouseNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
    for (const h of houses) {
      const out = composeAspectHouseOverlay(SUN_MOON_AXIS_APPLYING_BODY, {
        tier: 'full',
        housesReliable: true,
        natalHouse: h,
        lang: 'en',
      })
      expect(out).toBe(SUN_MOON_AXIS_APPLYING_BODY + ' ' + OVERLAYS_BY_HOUSE[h])
    }
  })

  it('Given a Batch A bespoke body (Sun→Moon axis applying) at house 1, the composed string should be exactly body + space + H1 overlay', () => {
    const out = composeAspectHouseOverlay(SUN_MOON_AXIS_APPLYING_BODY, {
      tier: 'full',
      housesReliable: true,
      natalHouse: 1,
      lang: 'en',
    })
    expect(out).toBe(SUN_MOON_AXIS_APPLYING_BODY + ' ' + H1_OVERLAY)
    expect(out).not.toContain('  ')
    expect(out).toContain('? You may notice it in how you present yourself to others.')
  })

  it('Given a Batch B Sun-archetype body (Sun→Mercury axis applying) at house 6, the composed string should be exactly body + space + H6 overlay', () => {
    const out = composeAspectHouseOverlay(SUN_MERCURY_AXIS_APPLYING_BODY, {
      tier: 'full',
      housesReliable: true,
      natalHouse: 6,
      lang: 'en',
    })
    expect(out).toBe(SUN_MERCURY_AXIS_APPLYING_BODY + ' ' + H6_OVERLAY)
    expect(out).not.toContain('  ')
  })

  it('Given a Batch C Moon-archetype body (Moon→Mercury axis applying) at house 11, the composed string should be exactly body + space + H11 overlay', () => {
    const out = composeAspectHouseOverlay(MOON_MERCURY_AXIS_APPLYING_BODY, {
      tier: 'full',
      housesReliable: true,
      natalHouse: 11,
      lang: 'en',
    })
    expect(out).toBe(MOON_MERCURY_AXIS_APPLYING_BODY + ' ' + H11_OVERLAY)
    expect(out).not.toContain('  ')
  })

  it('Given a Batch D Mercury-archetype body (Mercury→Sun flow applying) at house 4, the composed string should be exactly body + space + H4 overlay', () => {
    const out = composeAspectHouseOverlay(MERCURY_SUN_FLOW_APPLYING_BODY, {
      tier: 'full',
      housesReliable: true,
      natalHouse: 4,
      lang: 'en',
    })
    expect(out).toBe(MERCURY_SUN_FLOW_APPLYING_BODY + ' ' + H4_OVERLAY)
    expect(out).not.toContain('  ')
  })
})

describe('[composeAspectHouseOverlay] pass-through gating', () => {
  it('Given Half tier with housesReliable + natalHouse, should return body alone (overlay not appended)', () => {
    const out = composeAspectHouseOverlay(SUN_MOON_AXIS_APPLYING_BODY, {
      tier: 'half',
      housesReliable: true,
      natalHouse: 7,
      lang: 'en',
    })
    expect(out).toBe(SUN_MOON_AXIS_APPLYING_BODY)
  })

  it('Given Minimal tier with housesReliable + natalHouse, should return body alone (overlay never composes outside Full)', () => {
    const out = composeAspectHouseOverlay(SUN_MOON_AXIS_APPLYING_BODY, {
      tier: 'minimal',
      housesReliable: true,
      natalHouse: 5,
      lang: 'en',
    })
    expect(out).toBe(SUN_MOON_AXIS_APPLYING_BODY)
  })

  it('Given Full tier with housesReliable === false + natalHouse, should return body alone (unreliable houses never compose)', () => {
    const out = composeAspectHouseOverlay(SUN_MOON_AXIS_APPLYING_BODY, {
      tier: 'full',
      housesReliable: false,
      natalHouse: 8,
      lang: 'en',
    })
    expect(out).toBe(SUN_MOON_AXIS_APPLYING_BODY)
  })

  it('Given Full tier with housesReliable === undefined + natalHouse, should return body alone', () => {
    const out = composeAspectHouseOverlay(SUN_MOON_AXIS_APPLYING_BODY, {
      tier: 'full',
      housesReliable: undefined,
      natalHouse: 8,
      lang: 'en',
    })
    expect(out).toBe(SUN_MOON_AXIS_APPLYING_BODY)
  })

  it('Given Full tier with housesReliable === true but natalHouse undefined, should return body alone', () => {
    const out = composeAspectHouseOverlay(SUN_MOON_AXIS_APPLYING_BODY, {
      tier: 'full',
      housesReliable: true,
      natalHouse: undefined,
      lang: 'en',
    })
    expect(out).toBe(SUN_MOON_AXIS_APPLYING_BODY)
  })

  it('Given a body that is undefined, the composer should return undefined regardless of context', () => {
    const out = composeAspectHouseOverlay(undefined, {
      tier: 'full',
      housesReliable: true,
      natalHouse: 4,
      lang: 'en',
    })
    expect(out).toBeUndefined()
  })
})

describe('[getCopy] transit-aspect-to-natal × Full + house overlay', () => {
  it('Given Sun → Moon conjunction (Batch A bespoke) at Full + applying + housesReliable + house 7, should return body + " " + H7 overlay', () => {
    const out = getCopy(transitAspectSunMoonConjunction, 'full', 'en', {
      phase: 'applying',
      housesReliable: true,
      natalHouse: 7,
    })
    expect(out).toBe(SUN_MOON_AXIS_APPLYING_BODY + ' ' + H7_OVERLAY)
  })

  it('Given Sun → Moon trine (Batch A bespoke flow) at Full + applying + housesReliable + house 9, the composed body should end with the H9 overlay', () => {
    const out = getCopy(transitAspectSunMoonTrine, 'full', 'en', {
      phase: 'applying',
      housesReliable: true,
      natalHouse: 9,
    })
    expect(out?.endsWith(' ' + H9_OVERLAY)).toBe(true)
    expect(out).toContain('The Sun is approaching an easy angle with your Moon')
  })

  it('Given Sun → Mercury conjunction (Batch B archetype) at Full + applying + housesReliable + house 3, should return body + " " + H3 overlay', () => {
    const out = getCopy(transitAspectSunMercuryConjunction, 'full', 'en', {
      phase: 'applying',
      housesReliable: true,
      natalHouse: 3,
    })
    expect(out).toBe(SUN_MERCURY_AXIS_APPLYING_BODY + ' ' + H3_OVERLAY)
  })

  it('Given Moon → Mercury conjunction (Batch C archetype) at Full + applying + housesReliable + house 12, should return body + " " + H12 overlay', () => {
    const out = getCopy(transitAspectMoonMercuryConjunction, 'full', 'en', {
      phase: 'applying',
      housesReliable: true,
      natalHouse: 12,
    })
    expect(out).toBe(MOON_MERCURY_AXIS_APPLYING_BODY + ' ' + H12_OVERLAY)
  })

  it('Given Mercury → Sun sextile (Batch D archetype) at Full + applying + housesReliable + house 2, should return body + " " + H2 overlay', () => {
    const out = getCopy(transitAspectMercurySunSextile, 'full', 'en', {
      phase: 'applying',
      housesReliable: true,
      natalHouse: 2,
    })
    expect(out).toBe(MERCURY_SUN_FLOW_APPLYING_BODY + ' ' + H2_OVERLAY)
  })
})

describe('[getCopy] transit-aspect-to-natal × pass-through gating', () => {
  it('Given Sun → Moon conjunction at Full + applying + housesReliable=false + house 4, should return body alone (no overlay)', () => {
    const out = getCopy(transitAspectSunMoonConjunction, 'full', 'en', {
      phase: 'applying',
      housesReliable: false,
      natalHouse: 4,
    })
    expect(out).toBe(SUN_MOON_AXIS_APPLYING_BODY)
  })

  it('Given Sun → Moon conjunction at Full + applying + housesReliable=true + no natalHouse, should return body alone', () => {
    const out = getCopy(transitAspectSunMoonConjunction, 'full', 'en', {
      phase: 'applying',
      housesReliable: true,
    })
    expect(out).toBe(SUN_MOON_AXIS_APPLYING_BODY)
  })

  it('Given Sun → Moon conjunction at Full + applying with no overlay options at all, should return body alone (back-compat with pre-Batch-E callers)', () => {
    const out = getCopy(transitAspectSunMoonConjunction, 'full', 'en', {
      phase: 'applying',
    })
    expect(out).toBe(SUN_MOON_AXIS_APPLYING_BODY)
  })

  it('Given a historical half-tier request, should not surface body or overlay copy', () => {
    const out = getCopy(transitAspectSunMoonConjunction, 'half', 'en', {
      phase: 'applying',
      housesReliable: true,
      natalHouse: 6,
    })
    expect(out).toBeUndefined()
  })

  it('Given a historical lower-tier request, should not surface copy', () => {
    expect(
      getCopy(transitAspectSunMoonSquare, 'half', 'en', {
        phase: 'applying',
        housesReliable: true,
        natalHouse: 10,
      }),
    ).toBeUndefined()
  })
})

describe('[getCopy] transit-aspect-to-natal historical tier rejection', () => {
  it('Given Sun → Asc at a historical half tier, should return undefined', () => {
    const out = getCopy(transitAspectSunAscConjunction, 'half', 'en', {
      phase: 'applying',
      housesReliable: true,
      natalHouse: 1,
    })
    expect(out).toBeUndefined()
  })

  it('Given Moon → Asc at a historical half tier, should return undefined', () => {
    const out = getCopy(transitAspectMoonAscConjunction, 'half', 'en', {
      phase: 'applying',
      housesReliable: true,
      natalHouse: 1,
    })
    expect(out).toBeUndefined()
  })

  it('Given Sun → Asc at Full + housesReliable + house 1, the resolver should compose the Asc archetype body with the H1 overlay', () => {
    const out = getCopy(transitAspectSunAscConjunction, 'full', 'en', {
      phase: 'applying',
      housesReliable: true,
      natalHouse: 1,
    })
    expect(out?.endsWith(' ' + H1_OVERLAY)).toBe(true)
    expect(out).toContain('The Sun is nearing a strong angle with your Ascendant')
  })
})

describe('[getCopy] transit-aspect-to-natal × body-undefined → no overlay', () => {
  it('Given a synthetic outer-planet pair with no bespoke and no archetype, should return undefined even when overlay context is provided', () => {
    const synthetic: TransitAspectToNatalTemplate = {
      id: 'transit-aspect-jupiter-sun-trine-synthetic',
      type: 'transit-aspect-to-natal',
      windowClass: 'aspect',
      weight: 0.6,
      cooldownDays: 14,
      aspect: 'trine',
      transitPlanet: 'jupiter',
      natalTarget: 'sun',
      copy: {},
    }
    const out = getCopy(synthetic, 'full', 'en', {
      phase: 'applying',
      housesReliable: true,
      natalHouse: 4,
    })
    expect(out).toBeUndefined()
  })
})
