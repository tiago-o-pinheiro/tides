import { describe, expect, it, vi } from 'vitest'
import { getNatalChart } from '@tides/astro'
import { natalHouseAreaThemes, type HouseNumber } from '@tides/insights'
import {
  SUPPORTED_LOCALES,
  translate,
  type Translation,
  type TranslationKey,
} from '@tides/translations'

vi.mock('../../../language', () => ({}))

import { composeNatalContent } from './compose-natal'
import { SIGN_KEY, type SignName } from '../../tides.layout'

const t = (id: TranslationKey, replace?: Translation['replace']): string =>
  translate({ id, replace: { appName: 'Tides', ...(replace ?? {}) } }, 'en')

const SAGAN_NYC = {
  birthDate: new Date('1934-11-09T00:00:00Z'),
  birthLocation: { lat: 40.7128, lng: -74.006 },
}

describe('[composeNatalContent] full chart', () => {
  it('Given a full chart, should add five planet insights after the three main movements', () => {
    const chart = getNatalChart({
      ...SAGAN_NYC,
      birthTime: { hour: 17, minute: 5 },
    })

    expect(chart.tier).toBe('full')
    expect(chart.angles).not.toBeNull()

    const content = composeNatalContent(
      { chart, birthDate: SAGAN_NYC.birthDate, language: 'en' },
      t,
    )

    expect(content.kind).toBe('ready')
    if (content.kind !== 'ready') return

    expect(content.oneliners).toHaveLength(3)
    expect(content.movements.map((movement) => movement.factor)).toEqual([
      'sun',
      'moon',
      'asc',
    ])
    expect(content.planetGroups.map((group) => group.kind)).toEqual([
      'personal',
      'social',
    ])
    expect(
      content.planetGroups[0]?.insights.map((insight) => insight.planet),
    ).toEqual(['mercury', 'venus', 'mars'])
    expect(
      content.planetGroups[1]?.insights.map((insight) => insight.planet),
    ).toEqual(['jupiter', 'saturn'])
    expect(content.chartRuler).toMatchObject({
      title: 'Your chart ruler',
      planetGlyph: 'venus',
      rubric: expect.stringMatching(/^Taurus rising · Venus in /),
      body: expect.stringContaining('Venus rules Taurus rising'),
    })
    expect(content.movements.map(({ planetGlyph, signGlyph }) => ({
      planetGlyph,
      signGlyph,
    }))).toEqual([
      { planetGlyph: 'sun', signGlyph: 'scorpio' },
      { planetGlyph: 'moon', signGlyph: 'sagittarius' },
      { planetGlyph: null, signGlyph: 'taurus' },
    ])
    for (const line of content.oneliners) {
      expect(line.length).toBeGreaterThan(0)
    }
    for (const movement of content.movements) {
      expect(movement.rubric.length).toBeGreaterThan(0)
      expect(movement.body.length).toBeGreaterThan(0)
    }
  })
})

describe('[composeNatalContent] historical incomplete chart', () => {
  it('should be unreadable rather than composing a partial story', () => {
    const chart = getNatalChart({
      ...SAGAN_NYC,
      birthTime: { hour: 17, minute: 5 },
    })
    chart.tier = 'half'
    chart.housesReliable = false
    chart.angles = null

    const content = composeNatalContent(
      { chart, birthDate: SAGAN_NYC.birthDate, language: 'en' },
      t,
    )

    expect(content.kind).toBe('unreadable')
  })
})

describe('[composeNatalContent] the movement rubrics', () => {
  const chart = getNatalChart({
    ...SAGAN_NYC,
    birthTime: { hour: 17, minute: 5 },
  })

  it('Given every locale, should name the placement rather than leave a slot open', () => {
    for (const locale of SUPPORTED_LOCALES) {
      const localised = (id: TranslationKey, replace?: Translation['replace']): string =>
        translate({ id, replace: { appName: 'Tides', ...(replace ?? {}) } }, locale)
      const content = composeNatalContent(
        { chart, birthDate: SAGAN_NYC.birthDate, language: locale },
        localised,
      )

      if (content.kind !== 'ready') throw new Error(`${locale}: chart did not read`)

      for (const movement of content.movements) {
        expect({ locale, factor: movement.factor, rubric: movement.rubric }).toEqual({
          locale,
          factor: movement.factor,
          rubric: expect.not.stringContaining('${'),
        })
        expect(movement.rubric.length).toBeGreaterThan(0)
      }
      for (const group of content.planetGroups) {
        expect(group.title.length).toBeGreaterThan(0)
        for (const insight of group.insights) {
          expect(insight.rubric).not.toContain('${')
          expect(insight.body).not.toContain('${')
          expect(insight.body.length).toBeGreaterThan(0)
        }
      }
      expect(content.chartRuler?.rubric).not.toContain('${')
      expect(content.chartRuler?.body).not.toContain('${')
    }
  })

  it('Given reliable houses, should carry each interpreted planet into its own life domain in every locale', () => {
    for (const locale of SUPPORTED_LOCALES) {
      const localised = (id: TranslationKey, replace?: Translation['replace']): string =>
        translate({ id, replace: { appName: 'Tides', ...(replace ?? {}) } }, locale)
      const content = composeNatalContent(
        { chart, birthDate: SAGAN_NYC.birthDate, language: locale },
        localised,
      )

      if (content.kind !== 'ready') throw new Error(`${locale}: chart did not read`)

      const interpreted = [
        ...content.movements.flatMap((movement) =>
          movement.factor === 'asc'
            ? []
            : [{ planet: movement.factor, body: movement.body }],
        ),
        ...content.planetGroups.flatMap((group) =>
          group.insights.map((insight) => ({
            planet: insight.planet,
            body: insight.body,
          })),
        ),
      ]

      for (const placement of interpreted) {
        const { planet } = placement
        const house = chart.positions[planet].house as HouseNumber
        expect({ locale, planet, body: placement.body }).toEqual({
          locale,
          planet,
          body: expect.stringContaining(natalHouseAreaThemes[house].area[locale]),
        })
      }

      const rulerHouse = chart.positions.venus.house as HouseNumber
      expect(content.chartRuler?.body).toContain(
        natalHouseAreaThemes[rulerHouse].area[locale],
      )
    }
  })

  it('Given Mercury moves signs, should select a different tone from that chart', () => {
    const ariesMercury = {
      ...chart,
      positions: {
        ...chart.positions,
        mercury: { ...chart.positions.mercury, sign: 'Aries' as const },
      },
    }
    const taurusMercury = {
      ...chart,
      positions: {
        ...chart.positions,
        mercury: { ...chart.positions.mercury, sign: 'Taurus' as const },
      },
    }

    const mercuryBody = (candidate: typeof chart): string => {
      const content = composeNatalContent(
        { chart: candidate, birthDate: SAGAN_NYC.birthDate, language: 'en' },
        t,
      )
      if (content.kind !== 'ready') throw new Error('chart did not read')
      return content.planetGroups[0]?.insights[0]?.body ?? ''
    }

    expect(mercuryBody(ariesMercury)).toContain('bold beginnings')
    expect(mercuryBody(taurusMercury)).toContain('steadiness')
    expect(mercuryBody(ariesMercury)).not.toBe(mercuryBody(taurusMercury))
  })

  it('Given a rubric names the placement, should let the body speak without repeating it', () => {
    const content = composeNatalContent(
      { chart, birthDate: SAGAN_NYC.birthDate, language: 'en' },
      t,
    )

    if (content.kind !== 'ready') throw new Error('chart did not read')

    expect(content.movements.map((movement) => movement.rubric)).toEqual([
      'The Sun in Scorpio',
      'The Moon in Sagittarius',
      'The ascendant in Taurus',
    ])
  })
})

describe('[composeNatalContent] house integrity', () => {
  it('Given a claimed full chart with a missing planet house, should refuse the whole reading', () => {
    const chart = getNatalChart({
      ...SAGAN_NYC,
      birthTime: { hour: 17, minute: 5 },
    })
    chart.positions.venus.house = null

    expect(
      composeNatalContent(
        { chart, birthDate: SAGAN_NYC.birthDate, language: 'en' },
        t,
      ),
    ).toEqual({
      kind: 'unreadable',
      line: "Your birth chart isn’t available right now.",
    })
  })

  it.each([
    ['missing', null],
    [
      'invalid',
      { phase: 'not-a-phase', illumination: 1, age: 14.7, waxing: false },
    ],
  ])(
    'Given a full chart with a %s moon phase, should refuse rather than fabricate a Full Moon',
    (_label, moonPhase) => {
      const chart = getNatalChart({
        ...SAGAN_NYC,
        birthTime: { hour: 17, minute: 5 },
      })
      chart.moonPhase = moonPhase as typeof chart.moonPhase

      expect(
        composeNatalContent(
          { chart, birthDate: SAGAN_NYC.birthDate, language: 'en' },
          t,
        ),
      ).toEqual({
        kind: 'unreadable',
        line: "Your birth chart isn’t available right now.",
      })
    },
  )
})

describe('[composeNatalContent] outer chart rulers', () => {
  const cases = [
    ['Scorpio', 'pluto'],
    ['Aquarius', 'uranus'],
    ['Pisces', 'neptune'],
  ] as const

  it.each(cases)(
    'Given %s rising, should keep %s and its house while omitting generational sign emphasis in every locale',
    (ascendant, ruler) => {
      const base = getNatalChart({
        ...SAGAN_NYC,
        birthTime: { hour: 17, minute: 5 },
      })
      const chart = {
        ...base,
        angles: {
          ...base.angles!,
          asc: { ...base.angles!.asc, sign: ascendant },
        },
      }

      for (const locale of SUPPORTED_LOCALES) {
        const localised = (id: TranslationKey, replace?: Translation['replace']): string =>
          translate({ id, replace: { appName: 'Tides', ...(replace ?? {}) } }, locale)
        const content = composeNatalContent(
          { chart, birthDate: SAGAN_NYC.birthDate, language: locale },
          localised,
        )
        if (content.kind !== 'ready') throw new Error(`${locale}: chart did not read`)

        const rulerHouse = chart.positions[ruler].house as HouseNumber
        const replace = {
          ascendantSign: localised(SIGN_KEY[ascendant as SignName]),
          ruler: localised(`astro.planet.${ruler}` as TranslationKey),
        }
        expect(content.chartRuler).toEqual({
          title: localised('you.natal.sky.ruler.title'),
          planetGlyph: ruler,
          signGlyph: null,
          rubric: localised('you.natal.sky.ruler.outer.rubric', replace),
          body: `${localised('you.natal.sky.ruler.outer.body', replace)} ${localised(
            'tu.natal.house-context',
            { area: natalHouseAreaThemes[rulerHouse].area[locale] },
          )}`,
        })
      }
    },
  )
})

describe('[composeNatalContent] the birth date in the scene', () => {
  const APRIL_BARCELONA = {
    birthDate: new Date('1992-04-14T00:00:00Z'),
    birthLocation: { lat: 41.3874, lng: 2.1686 },
  }

  const sceneIn = (locale: (typeof SUPPORTED_LOCALES)[number]): string => {
    const chart = getNatalChart({
      ...APRIL_BARCELONA,
      birthTime: { hour: 9, minute: 30 },
    })
    const localised = (id: TranslationKey, replace?: Translation['replace']): string =>
      translate({ id, replace: { appName: 'Tides', ...(replace ?? {}) } }, locale)
    const content = composeNatalContent(
      { chart, birthDate: APRIL_BARCELONA.birthDate, language: locale },
      localised,
    )

    if (content.kind !== 'ready') throw new Error(`${locale}: chart did not read`)
    return content.scene.replaceAll('\u2019', "'")
  }


  it('Given the other locales, should keep the connective the month carries', () => {
    expect(sceneIn('es')).toContain('de abril de 1992')
    expect(sceneIn('pt-br')).toContain('de abril de 1992')
    expect(sceneIn('en')).toContain('in April 1992')
  })
})
