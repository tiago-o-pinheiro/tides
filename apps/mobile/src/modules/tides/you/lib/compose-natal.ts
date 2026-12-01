import { isFullNatalChart, type NatalChart, type PlanetKey } from '@tides/astro'
import { natalHouseAreaThemes, type HouseNumber } from '@tides/insights'
import type { SupportedLocale } from '@tides/translations'
import type { PlanetGlyph, SignGlyph } from '@tides/ui'
import { SIGN_KEY, type SignName } from '../../tides.layout'
import { type TranslateFn } from '../../../language'
import { monthWithConnectiveKey } from '../../lib/month-key'
import {
  bridgeKey,
  chartRulerFor,
  cuspNeighbour,
  elementOf,
  moonPhaseSceneKey,
  movementKey,
  planetReadingKey,
  planetNameKey,
  onelinerKey,
  readingKey,
  signGlyphFor,
  signToneKey,
  sunMoonRelationship,
  sunVerbKey,
  toSignName,
  type NatalInsightPlanet,
  weekdayKey,
} from './natal-vocab'

export type NatalMovement = {
  factor: 'sun' | 'moon' | 'asc'
  planetGlyph: PlanetGlyph | null
  signGlyph: SignGlyph
  rubric: string
  body: string
}

export type NatalPlanetInsight = {
  planet: NatalInsightPlanet
  planetGlyph: PlanetGlyph
  signGlyph: SignGlyph
  rubric: string
  body: string
}

export type NatalPlanetGroup = {
  kind: 'personal' | 'social'
  title: string
  insights: readonly NatalPlanetInsight[]
}

export type NatalChartRuler = {
  title: string
  planetGlyph: PlanetGlyph
  signGlyph: SignGlyph | null
  rubric: string
  body: string
}

export type NatalContent =
  | { kind: 'unreadable'; line: string }
  | {
      kind: 'ready'
      scene: string
      oneliners: string[]
      movements: readonly NatalMovement[]
      planetGroups: readonly NatalPlanetGroup[]
      chartRuler: NatalChartRuler | null
    }

type ComposeInput = {
  chart: NatalChart
  birthDate: Date
  language: SupportedLocale
}

const asHouseNumber = (house: number | null): HouseNumber | null =>
  house !== null && Number.isInteger(house) && house >= 1 && house <= 12
    ? (house as HouseNumber)
    : null

const OUTER_CHART_RULERS = new Set<PlanetKey>([
  'uranus',
  'neptune',
  'pluto',
])

export const composeNatalContent = (
  input: ComposeInput,
  t: TranslateFn,
): NatalContent => {
  const { chart, birthDate, language } = input

  const sunSign = toSignName(chart.positions.sun?.sign)
  const moonSign = toSignName(chart.positions.moon?.sign)
  const moonPhase = chart.moonPhase?.phase

  if (!isFullNatalChart(chart) || !sunSign || !moonSign || !moonPhase) {
    return { kind: 'unreadable', line: t('tu.natal.unreadable') }
  }

  const ascSign = toSignName(chart.angles!.asc.sign)
  if (!ascSign) return { kind: 'unreadable', line: t('tu.natal.unreadable') }

  const moonUncertain = chart.cuspUncertainBodies.includes('moon')

  const sceneReplace: Record<string, string> = {
    weekday: t(weekdayKey(birthDate.getUTCDay())),
    month: t(monthWithConnectiveKey(birthDate.getUTCMonth())),
    year: String(birthDate.getUTCFullYear()),
    sunVerb: t(sunVerbKey(elementOf(sunSign))),
    sunSign: t(SIGN_KEY[sunSign]),
    moonPhase: t(moonPhaseSceneKey(moonPhase)),
    moonSign: t(SIGN_KEY[moonSign]),
  }

  const scene = moonUncertain
    ? t('tu.natal.scene.cusp', {
        ...sceneReplace,
        moonSignB: t(
          SIGN_KEY[cuspNeighbour(moonSign, chart.positions.moon.degreeInSign)],
        ),
      })
    : t('tu.natal.scene', sceneReplace)

  const oneliners = [
    t(onelinerKey('sun', sunSign)),
    t(onelinerKey('moon', moonSign)),
    t(onelinerKey('asc', ascSign)),
  ]

  const relationship = sunMoonRelationship(sunSign, moonSign)
  const moonParagraph = `${t(bridgeKey(relationship))} ${t(readingKey('moon', moonSign))}`

  const movement = (
    factor: 'sun' | 'moon' | 'asc',
    sign: SignName,
    body: string,
    house: HouseNumber | null,
  ): NatalMovement => ({
    factor,
    planetGlyph: factor === 'asc' ? null : factor,
    signGlyph: signGlyphFor(sign),
    rubric: t(movementKey(factor), { sign: t(SIGN_KEY[sign]) }),
    body:
      house === null
        ? body
        : `${body} ${t('tu.natal.house-context', {
            area: natalHouseAreaThemes[house].area[language],
          })}`,
  })

  const movements = [
    movement(
      'sun',
      sunSign,
      t(readingKey('sun', sunSign)),
      asHouseNumber(chart.positions.sun.house),
    ),
    movement(
      'moon',
      moonSign,
      moonParagraph,
      asHouseNumber(chart.positions.moon.house),
    ),
    movement('asc', ascSign, t(readingKey('asc', ascSign)), null),
  ]

  const planetInsight = (
    planet: NatalInsightPlanet,
  ): NatalPlanetInsight | null => {
    const sign = toSignName(chart.positions[planet]?.sign)
    if (!sign) return null
    const house = asHouseNumber(chart.positions[planet]?.house ?? null)
    if (house === null) return null
    const translatedSign = t(SIGN_KEY[sign])
    const signBody = t(planetReadingKey(planet), {
      sign: translatedSign,
      tone: t(signToneKey(sign)),
    })
    return {
      planet,
      planetGlyph: planet,
      signGlyph: signGlyphFor(sign),
      rubric: t(movementKey(planet), { sign: translatedSign }),
      body: `${signBody} ${t('tu.natal.house-context', {
        area: natalHouseAreaThemes[house].area[language],
      })}`,
    }
  }

  const insightsFor = (
    planets: readonly NatalInsightPlanet[],
  ): NatalPlanetInsight[] =>
    planets
      .map(planetInsight)
      .filter((insight): insight is NatalPlanetInsight => insight !== null)

  const planetGroups: readonly NatalPlanetGroup[] = [
    {
      kind: 'personal',
      title: t('you.natal.sky.planets.personal'),
      insights: insightsFor(['mercury', 'venus', 'mars']),
    },
    {
      kind: 'social',
      title: t('you.natal.sky.planets.social'),
      insights: insightsFor(['jupiter', 'saturn']),
    },
  ]

  const ruler = ascSign ? chartRulerFor(ascSign) : null
  const rulerSign = ruler ? toSignName(chart.positions[ruler]?.sign) : null
  const rulerHouse = ruler
    ? asHouseNumber(chart.positions[ruler]?.house ?? null)
    : null
  const chartRuler: NatalChartRuler | null =
    chart.housesReliable && ascSign && ruler && rulerSign && rulerHouse
      ? (() => {
          const isOuterRuler = OUTER_CHART_RULERS.has(ruler)
          return {
            title: t('you.natal.sky.ruler.title'),
            planetGlyph: ruler,
            signGlyph: isOuterRuler ? null : signGlyphFor(rulerSign),
            rubric: t(
              isOuterRuler
                ? 'you.natal.sky.ruler.outer.rubric'
                : 'you.natal.sky.ruler.rubric',
              {
                ascendantSign: t(SIGN_KEY[ascSign]),
                ruler: t(planetNameKey(ruler)),
                rulerSign: t(SIGN_KEY[rulerSign]),
              },
            ),
            body: `${t(
              isOuterRuler
                ? 'you.natal.sky.ruler.outer.body'
                : 'you.natal.sky.ruler.body',
              {
                ascendantSign: t(SIGN_KEY[ascSign]),
                ruler: t(planetNameKey(ruler)),
                rulerSign: t(SIGN_KEY[rulerSign]),
                tone: t(signToneKey(rulerSign)),
              },
            )} ${t('tu.natal.house-context', {
              area: natalHouseAreaThemes[rulerHouse].area[language],
            })}`,
          }
        })()
      : null

  return {
    kind: 'ready',
    scene,
    oneliners,
    movements,
    planetGroups,
    chartRuler,
  }
}
