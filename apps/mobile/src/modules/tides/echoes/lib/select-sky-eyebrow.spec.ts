import { describe, expect, it } from 'vitest'
import { dictionaries, SUPPORTED_LOCALES } from '@tides/translations'
import type { SkyContact } from './select-sky-contact'
import { selectSkyEyebrowKey } from './select-sky-eyebrow'

const CONTACTS: readonly { contact: SkyContact; key: string | null }[] = [
  {
    contact: {
      family: 'transit-aspect-to-natal',
      transitPlanet: 'venus',
      aspect: 'trine',
      target: { kind: 'planet', key: 'moon' },
      phase: 'applying',
      exactAt: null,
    },
    key: 'notice.sky.eyebrow.aspect',
  },
  {
    contact: {
      family: 'inner-planet-in-sign',
      planet: 'mercury',
      sign: 'gemini',
      windowEnd: null,
      exactAt: null,
    },
    key: 'notice.sky.eyebrow.passage',
  },
  {
    contact: { family: 'mercury-retrograde', station: 'mid-rx', sign: null, exactAt: null },
    key: 'notice.sky.eyebrow.turning',
  },
  {
    contact: {
      family: 'lunar-event-on-natal',
      event: 'new',
      target: 'sun',
      exactAt: '2026-03-01T00:00:00.000Z',
    },
    key: 'notice.sky.eyebrow.meeting',
  },
  {
    contact: {
      family: 'lunar-event-on-natal',
      event: 'full',
      target: 'sun',
      exactAt: '2026-03-01T00:00:00.000Z',
    },
    key: 'notice.sky.eyebrow.meeting',
  },
  {
    contact: { family: 'moon-in-sign', sign: 'cancer', exactAt: null },
    key: null,
  },
]

describe('[selectSkyEyebrowKey]', () => {
  it.each(CONTACTS)('Given a $contact.family contact, should name the kind of sky event', ({ contact, key }) => {
    expect(selectSkyEyebrowKey(contact)).toBe(key)
  })

  it('should resolve every eyebrow in every shipped locale', () => {
    for (const { key } of CONTACTS) {
      if (key === null) continue
      for (const locale of SUPPORTED_LOCALES) {
        const text = dictionaries[locale][key as keyof (typeof dictionaries)[typeof locale]]
        expect(typeof text, `${key} :: ${locale}`).toBe('string')
        expect((text as string).length, `${key} :: ${locale} :: "${text}"`).toBeGreaterThan(0)
      }
    }
  })

  it('should never name the user or a date', () => {
    for (const { key } of CONTACTS) {
      if (key === null) continue
      for (const locale of SUPPORTED_LOCALES) {
        const text = dictionaries[locale][key as keyof (typeof dictionaries)[typeof locale]] as string
        expect(text).not.toMatch(/\$\{/)
        expect(text).not.toMatch(/\d/)
      }
    }
  })
})
