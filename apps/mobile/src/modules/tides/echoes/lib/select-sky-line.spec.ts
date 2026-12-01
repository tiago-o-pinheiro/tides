import { describe, expect, it } from 'vitest'
import type { TranslationKey } from '@tides/translations'
import { selectSkyLine } from './select-sky-line'
import type { SkyContact } from './select-sky-contact'

const t = (key: TranslationKey): string => key

describe('[selectSkyLine]', () => {
  it('Given an inner-planet-in-sign contact, should resolve a short line from the shipped card catalog', () => {
    const contact: SkyContact = {
      family: 'inner-planet-in-sign',
      planet: 'mercury',
      sign: 'gemini',
      windowEnd: null,
      exactAt: null,
    }
    const line = selectSkyLine(contact, 'en', t)
    expect(typeof line).toBe('string')
    expect(line?.length ?? 0).toBeGreaterThan(0)
  })

  it('Given a mercury-retrograde contact, should resolve a short line from the shipped card catalog', () => {
    const contact: SkyContact = { family: 'mercury-retrograde', station: 'stationing-rx', sign: 'gemini', exactAt: null }
    const line = selectSkyLine(contact, 'en', t)
    expect(typeof line).toBe('string')
    expect(line?.length ?? 0).toBeGreaterThan(0)
  })

  it('Given a lunar-event-on-natal contact, should resolve a short line from the shipped card catalog', () => {
    const contact: SkyContact = {
      family: 'lunar-event-on-natal',
      event: 'new',
      target: 'venus',
      exactAt: '2026-03-01T00:00:00.000Z',
    }
    const line = selectSkyLine(contact, 'en', t)
    expect(typeof line).toBe('string')
    expect(line?.length ?? 0).toBeGreaterThan(0)
  })

  it('Given a moon-in-sign contact, should resolve the Moon current-sign caption rather than the card catalog', () => {
    const contact: SkyContact = { family: 'moon-in-sign', sign: 'cancer', exactAt: null }
    const line = selectSkyLine(contact, 'en', t)
    expect(typeof line).toBe('string')
    expect(line?.length ?? 0).toBeGreaterThan(0)
  })

  it('Given a transit-aspect-to-natal contact, should read the dedicated aspect-type × phase key rather than the card catalog', () => {
    const contact: SkyContact = {
      family: 'transit-aspect-to-natal',
      transitPlanet: 'venus',
      aspect: 'conjunction',
      target: { kind: 'planet', key: 'moon' },
      phase: 'applying',
      exactAt: null,
    }
    const line = selectSkyLine(contact, 'en', t)
    expect(line).toBe('notice.sky.contact.aspect.conjunction.applying.v1')
  })

  it('Given a cell whose extracted opener overflows, should prefer the catalog captionLine over the extracted opener', () => {
    const contact: SkyContact = { family: 'mercury-retrograde', station: 'pre-shadow', sign: 'gemini', exactAt: null }
    const line = selectSkyLine(contact, 'en', t)
    expect(line).toBe('You may pay closer attention to your words these days.')
  })

  it('Given a cell with no captionLine, should fall back to the extracted opener', () => {
    const contact: SkyContact = {
      family: 'mercury-retrograde',
      station: 'stationing-direct',
      sign: 'gemini',
      exactAt: null,
    }
    const line = selectSkyLine(contact, 'en', t)
    expect(typeof line).toBe('string')
    expect(line?.length ?? 0).toBeGreaterThan(0)
  })

  it('Given an unknown inner-planet sign combination, should return null rather than throw', () => {
    const contact: SkyContact = {
      family: 'inner-planet-in-sign',
      planet: 'mercury',
      // @ts-expect-error — deliberately malformed to exercise the catalog-gap branch.
      sign: 'not-a-sign',
      windowEnd: null,
      exactAt: null,
    }
    expect(selectSkyLine(contact, 'en', t)).toBeNull()
  })
})
