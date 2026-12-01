import type { TranslationKey } from '@tides/translations'
import type { GlyphName, PlanetGlyph } from '@tides/ui'
import type { TranslateFn } from '../../../language'
import { planetName, signName, aspectName } from '../../lib/sky-glyph-format'
import type { SkyContact, SkyNatalTarget } from './select-sky-contact'

const ANGLE_LABEL_KEY: Record<'asc' | 'mc', TranslationKey> = {
  asc: 'notice.sky.angle.asc',
  mc: 'notice.sky.angle.mc',
}

const LUNATION_WORD_KEY: Record<'new' | 'full', TranslationKey> = {
  new: 'notice.sky.contact.lunation-word.new',
  full: 'notice.sky.contact.lunation-word.full',
}

const targetLabelOf = (target: SkyNatalTarget, t: TranslateFn): string =>
  target.kind === 'planet' ? planetName(target.key, t) : t(ANGLE_LABEL_KEY[target.key])

/**
 * `spoken` is the plain form the card's `accessibilityLabel` carries verbatim
 * — a `Glyph` never reaches an accessibility label, so the middle glyph's own
 * word lives here and only here.
 */
export type ContactIdentity = {
  spoken: string
  planetGlyph: PlanetGlyph
  a: string
  middleGlyph: GlyphName
  b: string | null
}

export const buildContactIdentity = (contact: SkyContact, t: TranslateFn): ContactIdentity => {
  switch (contact.family) {
    case 'inner-planet-in-sign': {
      const planet = planetName(contact.planet, t)
      const sign = signName(contact.sign, t)
      return {
        spoken: `${planet} ${sign}`,
        planetGlyph: contact.planet,
        a: planet,
        middleGlyph: contact.sign,
        b: sign,
      }
    }

    case 'mercury-retrograde': {
      const planet = planetName('mercury', t)
      return {
        spoken: `${planet} ${t('astro.motion.retrograde')}`,
        planetGlyph: 'mercury',
        a: planet,
        middleGlyph: 'retrograde',
        b: null,
      }
    }

    case 'transit-aspect-to-natal': {
      const transiting = planetName(contact.transitPlanet, t)
      const aspect = aspectName(contact.aspect, t)
      const target = targetLabelOf(contact.target, t)
      return {
        spoken: `${transiting} ${aspect} ${target}`,
        planetGlyph: contact.transitPlanet,
        a: transiting,
        middleGlyph: contact.aspect,
        b: target,
      }
    }

    case 'lunar-event-on-natal': {
      const word = t(LUNATION_WORD_KEY[contact.event])
      const aspect = aspectName('conjunction', t)
      const target = planetName(contact.target, t)
      return {
        spoken: `${word} ${aspect} ${target}`,
        planetGlyph: 'moon',
        a: word,
        middleGlyph: 'conjunction',
        b: target,
      }
    }

    case 'moon-in-sign': {
      const moon = planetName('moon', t)
      const sign = signName(contact.sign, t)
      return {
        spoken: `${moon} ${sign}`,
        planetGlyph: 'moon',
        a: moon,
        middleGlyph: contact.sign,
        b: sign,
      }
    }
  }
}
