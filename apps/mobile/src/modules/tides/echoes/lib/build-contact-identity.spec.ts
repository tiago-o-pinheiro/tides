import { describe, expect, it } from 'vitest'
import type { TranslationKey } from '@tides/translations'
import { buildContactIdentity } from './build-contact-identity'
import type { SkyContact } from './select-sky-contact'

const t = (key: TranslationKey): string => key

describe('[buildContactIdentity]', () => {
  it('Given an inner-planet-in-sign contact, should lead with the planet glyph and spell both bodies', () => {
    const contact: SkyContact = {
      family: 'inner-planet-in-sign',
      planet: 'mercury',
      sign: 'gemini',
      windowEnd: null,
      exactAt: null,
    }
    expect(buildContactIdentity(contact, t)).toEqual({
      spoken: 'astro.planet.mercury astro.sign.gemini',
      planetGlyph: 'mercury',
      a: 'astro.planet.mercury',
      middleGlyph: 'gemini',
      b: 'astro.sign.gemini',
    })
  })

  it('Given a mercury-retrograde contact, should carry the retrograde glyph and no second body', () => {
    const contact: SkyContact = {
      family: 'mercury-retrograde',
      station: 'mid-rx',
      sign: 'gemini',
      exactAt: null,
    }
    expect(buildContactIdentity(contact, t)).toEqual({
      spoken: 'astro.planet.mercury astro.motion.retrograde',
      planetGlyph: 'mercury',
      a: 'astro.planet.mercury',
      middleGlyph: 'retrograde',
      b: null,
    })
  })

  it('Given a transit-aspect-to-natal contact with a planet target, should name the transiting body first', () => {
    const contact: SkyContact = {
      family: 'transit-aspect-to-natal',
      transitPlanet: 'venus',
      aspect: 'conjunction',
      target: { kind: 'planet', key: 'moon' },
      phase: 'applying',
      exactAt: null,
    }
    expect(buildContactIdentity(contact, t)).toEqual({
      spoken: 'astro.planet.venus astro.aspect.conjunction astro.planet.moon',
      planetGlyph: 'venus',
      a: 'astro.planet.venus',
      middleGlyph: 'conjunction',
      b: 'astro.planet.moon',
    })
  })

  it('Given an angle target, should carry it inline as the second body rather than restacking it on its own line', () => {
    const contact: SkyContact = {
      family: 'transit-aspect-to-natal',
      transitPlanet: 'mars',
      aspect: 'square',
      target: { kind: 'angle', key: 'asc' },
      phase: 'separating',
      exactAt: null,
    }
    expect(buildContactIdentity(contact, t)).toEqual({
      spoken: 'astro.planet.mars astro.aspect.square notice.sky.angle.asc',
      planetGlyph: 'mars',
      a: 'astro.planet.mars',
      middleGlyph: 'square',
      b: 'notice.sky.angle.asc',
    })
  })

  it('Given a lunar-event-on-natal contact, should lead with the moon and name the lunation before the target', () => {
    const contact: SkyContact = {
      family: 'lunar-event-on-natal',
      event: 'full',
      target: 'venus',
      exactAt: '2026-03-01T00:00:00.000Z',
    }
    expect(buildContactIdentity(contact, t)).toEqual({
      spoken:
        'notice.sky.contact.lunation-word.full astro.aspect.conjunction astro.planet.venus',
      planetGlyph: 'moon',
      a: 'notice.sky.contact.lunation-word.full',
      middleGlyph: 'conjunction',
      b: 'astro.planet.venus',
    })
  })

  it('Given a moon-in-sign contact, should name the Moon and spell its sign', () => {
    const contact: SkyContact = { family: 'moon-in-sign', sign: 'cancer', exactAt: null }
    expect(buildContactIdentity(contact, t)).toEqual({
      spoken: 'astro.planet.moon astro.sign.cancer',
      planetGlyph: 'moon',
      a: 'astro.planet.moon',
      middleGlyph: 'cancer',
      b: 'astro.sign.cancer',
    })
  })
})
