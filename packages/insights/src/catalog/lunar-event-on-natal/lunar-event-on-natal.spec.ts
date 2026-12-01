import { describe, expect, it } from 'vitest'
import { getCopy } from '../../get-copy'
import { getInsightTemplate } from '../../get-template'
import {
  lunarEventFullMoonOnNatalMars,
  lunarEventFullMoonOnNatalMercury,
  lunarEventFullMoonOnNatalMoon,
  lunarEventFullMoonOnNatalSun,
  lunarEventFullMoonOnNatalVenus,
  lunarEventNewMoonOnNatalMars,
  lunarEventNewMoonOnNatalMercury,
  lunarEventNewMoonOnNatalMoon,
  lunarEventNewMoonOnNatalSun,
  lunarEventNewMoonOnNatalVenus,
} from './lunar-event-on-natal'

const NEW_MOON_ON_NATAL_SUN_EN =
  "Today's new moon meets your Sun, which relates to how you show up and what gives you energy. You may want to express a new side of yourself. What would you like to show this week?"

const FULL_MOON_ON_NATAL_SUN_EN =
  "Today's full moon reaches your Sun, which relates to how you show up and what gives you energy. You may see a familiar part of yourself more clearly. What have you noticed about how you present yourself this week?"

const NEW_MOON_ON_NATAL_MOON_EN =
  "Today's new moon meets your Moon, which relates to how you feel. This happens about once a year. You may notice a feeling or need that wants your attention again. Is there something you would like to express this week?"

const FULL_MOON_ON_NATAL_MOON_EN =
  "Today's full moon reaches your Moon, which relates to how you feel. This happens about once a year. A feeling you have noticed for a while may become clearer. What do you understand better about it now?"

const NEW_MOON_ON_NATAL_MERCURY_EN =
  "Today's new moon meets your Mercury, which relates to thinking and communication. You may be starting to understand an idea that is still hard to explain. What would you like to think through or say differently?"

const FULL_MOON_ON_NATAL_MERCURY_EN =
  "Today's full moon reaches your Mercury, which relates to thinking and communication. Something you have said recently may make more sense now. Have you understood a recent conversation in a new way?"

const NEW_MOON_ON_NATAL_VENUS_EN =
  "Today's new moon meets your Venus, which relates to what you enjoy, value, and seek in relationships. A new interest may catch your attention. What would you like to explore?"

const FULL_MOON_ON_NATAL_VENUS_EN =
  "Today's full moon reaches your Venus, which relates to what you enjoy, value, and seek in relationships. You may see a long-held wish more clearly. What have you wanted for a while?"

const NEW_MOON_ON_NATAL_MARS_EN =
  "Today's new moon meets your Mars, which relates to your drive to act. You may want to begin something before you have a full plan. What would you like to take a first step toward?"

const FULL_MOON_ON_NATAL_MARS_EN =
  "Today's full moon reaches your Mars, which relates to your drive to act. A direction you have been considering may become clearer. Is there something you now know you want to do, even if you have not started?"

const CELL_FIXTURES = [
  {
    template: lunarEventNewMoonOnNatalSun,
    id: 'lunar-event-new-moon-on-natal-sun',
    event: 'new-moon' as const,
    natalTarget: 'sun' as const,
    en: NEW_MOON_ON_NATAL_SUN_EN,
  },
  {
    template: lunarEventFullMoonOnNatalSun,
    id: 'lunar-event-full-moon-on-natal-sun',
    event: 'full-moon' as const,
    natalTarget: 'sun' as const,
    en: FULL_MOON_ON_NATAL_SUN_EN,
  },
  {
    template: lunarEventNewMoonOnNatalMoon,
    id: 'lunar-event-new-moon-on-natal-moon',
    event: 'new-moon' as const,
    natalTarget: 'moon' as const,
    en: NEW_MOON_ON_NATAL_MOON_EN,
  },
  {
    template: lunarEventFullMoonOnNatalMoon,
    id: 'lunar-event-full-moon-on-natal-moon',
    event: 'full-moon' as const,
    natalTarget: 'moon' as const,
    en: FULL_MOON_ON_NATAL_MOON_EN,
  },
  {
    template: lunarEventNewMoonOnNatalMercury,
    id: 'lunar-event-new-moon-on-natal-mercury',
    event: 'new-moon' as const,
    natalTarget: 'mercury' as const,
    en: NEW_MOON_ON_NATAL_MERCURY_EN,
  },
  {
    template: lunarEventFullMoonOnNatalMercury,
    id: 'lunar-event-full-moon-on-natal-mercury',
    event: 'full-moon' as const,
    natalTarget: 'mercury' as const,
    en: FULL_MOON_ON_NATAL_MERCURY_EN,
  },
  {
    template: lunarEventNewMoonOnNatalVenus,
    id: 'lunar-event-new-moon-on-natal-venus',
    event: 'new-moon' as const,
    natalTarget: 'venus' as const,
    en: NEW_MOON_ON_NATAL_VENUS_EN,
  },
  {
    template: lunarEventFullMoonOnNatalVenus,
    id: 'lunar-event-full-moon-on-natal-venus',
    event: 'full-moon' as const,
    natalTarget: 'venus' as const,
    en: FULL_MOON_ON_NATAL_VENUS_EN,
  },
  {
    template: lunarEventNewMoonOnNatalMars,
    id: 'lunar-event-new-moon-on-natal-mars',
    event: 'new-moon' as const,
    natalTarget: 'mars' as const,
    en: NEW_MOON_ON_NATAL_MARS_EN,
  },
  {
    template: lunarEventFullMoonOnNatalMars,
    id: 'lunar-event-full-moon-on-natal-mars',
    event: 'full-moon' as const,
    natalTarget: 'mars' as const,
    en: FULL_MOON_ON_NATAL_MARS_EN,
  },
]

describe('[lunar-event-on-natal] byte-exact full resolution', () => {
  for (const { template, id, en } of CELL_FIXTURES) {
    it(`Given ${id} at full tier in EN, should return the locked cell string verbatim`, () => {
      expect(getCopy(template, 'full', 'en')).toBe(en)
    })
  }
})

describe('[lunar-event-on-natal] template id agrees with event and natalTarget discriminators', () => {
  for (const { template, id, event, natalTarget } of CELL_FIXTURES) {
    it(`Given ${id}, the template's event field should equal '${event}' and natalTarget should equal '${natalTarget}'`, () => {
      expect(template.id).toBe(id)
      expect(template.event).toBe(event)
      expect(template.natalTarget).toBe(natalTarget)
    })
  }
})

describe('[lunar-event-on-natal] historical lower-tier rejection', () => {
  for (const { template, id } of CELL_FIXTURES) {
    it(`Given ${id}, lower-tier requests should not resolve active copy`, () => {
      expect(getCopy(template, 'half', 'en')).toBeUndefined()
      expect(getCopy(template, 'minimal', 'en')).toBeUndefined()
    })
  }
})

describe('[lunar-event-on-natal] event distinction — new-moon vs full-moon strings differ per natal target', () => {
  // The §A authoring scan confirms new-moon-vs-full-moon felt-distinction is
  // distinct in every pair, not templated. This guard verifies authoring did
  // not accidentally duplicate strings between the seed and peak cells of any
  // natal target.
  const TARGETS = ['sun', 'moon', 'mercury', 'venus', 'mars'] as const

  for (const target of TARGETS) {
    it(`Given natal target '${target}', the new-moon and full-moon strings should be different`, () => {
      const newMoon = CELL_FIXTURES.find(
        (c) => c.event === 'new-moon' && c.natalTarget === target,
      )!
      const fullMoon = CELL_FIXTURES.find(
        (c) => c.event === 'full-moon' && c.natalTarget === target,
      )!
      expect(newMoon.en).not.toBe(fullMoon.en)
    })
  }
})

describe('[lunar-event-on-natal] window deixis variant (Ruling 5)', () => {
  const LANGS = ['en', 'es', 'pt-br'] as const
  const TODAY_WORDS: Record<(typeof LANGS)[number], string> = {
    en: 'today',
    es: 'hoy',
    'pt-br': 'hoje',
  }

  for (const { template, id } of CELL_FIXTURES) {
    for (const lang of LANGS) {
        it(`Given ${id} at full tier in ${lang}, the window variant should differ from the exact-day variant and avoid absolute-day deixis`, () => {
          const exactDay = getCopy(template, 'full', lang, { deixis: 'exact-day' })
          const windowCopy = getCopy(template, 'full', lang, { deixis: 'window' })
          expect(windowCopy).toBeDefined()
          expect(windowCopy).not.toBe(exactDay)
          const todayWord = TODAY_WORDS[lang]
          expect(windowCopy!.toLowerCase().includes(todayWord)).toBe(false)
        })
    }
  }

  it('Given no deixis option, should default to the exact-day variant (backward compatible)', () => {
    const template = CELL_FIXTURES[0]!.template
    expect(getCopy(template, 'full', 'en')).toBe(
      getCopy(template, 'full', 'en', { deixis: 'exact-day' }),
    )
  })

  it('Given exact-day EN copy, should name the lunar event as happening today', () => {
    expect(NEW_MOON_ON_NATAL_SUN_EN.startsWith("Today's new moon")).toBe(true)
    expect(FULL_MOON_ON_NATAL_MARS_EN.startsWith("Today's full moon")).toBe(true)
  })
})

describe('[lunar-event-on-natal] resolver smoke test — registry lookup', () => {
  // Spot-check: the registry-side `getInsightTemplate` lookup returns the same
  // object that `getCopy` resolves the locked string from. Full coverage of
  // registry membership lives in `get-template.spec.ts` (id list assertion).
  it('Given lunar-event-new-moon-on-natal-moon via getInsightTemplate, should resolve the locked lunar-return string at full tier', () => {
    const t = getInsightTemplate('lunar-event-new-moon-on-natal-moon')
    expect(t).toBeDefined()
    expect(t?.type).toBe('lunar-event-on-natal')
    expect(getCopy(t!, 'full', 'en')).toBe(NEW_MOON_ON_NATAL_MOON_EN)
  })
})
