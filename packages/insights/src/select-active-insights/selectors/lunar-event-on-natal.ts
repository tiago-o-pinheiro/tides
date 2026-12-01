import type { NatalChart, PlanetKey } from '@tides/astro'
import { getCopy } from '../../get-copy'
import { getTitle } from '../../get-title'
import { getInsightTemplate } from '../../get-template'
import { buildCadenceKey } from '../helpers/cadence-key'
import { resolveCopyTier } from '../helpers/chart-tier'
import type { ActiveInsight, SelectorInput } from '../types'

const ZODIAC_ORDER = [
  'Aries',
  'Taurus',
  'Gemini',
  'Cancer',
  'Leo',
  'Virgo',
  'Libra',
  'Scorpio',
  'Sagittarius',
  'Capricorn',
  'Aquarius',
  'Pisces',
] as const

const absLongitudeFromSign = (
  sign: string,
  degreeInSign: number,
): number | null => {
  const idx = ZODIAC_ORDER.findIndex((s) => s === sign)
  if (idx < 0) return null
  return idx * 30 + degreeInSign
}

const angularDistance = (a: number, b: number): number => {
  const raw = Math.abs(a - b) % 360
  return raw > 180 ? 360 - raw : raw
}

const NATAL_TARGETS: ReadonlyArray<PlanetKey> = [
  'sun',
  'moon',
  'mercury',
  'venus',
  'mars',
]

const NORMAL_WINDOW_MS = 2 * 24 * 60 * 60 * 1000
const ECLIPSE_WINDOW_MS = 7 * 24 * 60 * 60 * 1000
const NATAL_NON_MOON_ORB = 3
const NATAL_MOON_ORB = 1

const orbForTarget = (target: PlanetKey): number =>
  target === 'moon' ? NATAL_MOON_ORB : NATAL_NON_MOON_ORB

const inActiveWindow = (
  now: Date,
  lunationDateUTC: string,
  isEclipse: boolean,
): boolean => {
  const lunationMs = Date.parse(lunationDateUTC)
  if (Number.isNaN(lunationMs)) return false
  const delta = Math.abs(now.getTime() - lunationMs)
  return delta <= (isEclipse ? ECLIPSE_WINDOW_MS : NORMAL_WINDOW_MS)
}

const findContact = (
  chart: NatalChart,
  lunationLongitude: number,
  cuspUncertain: ReadonlySet<PlanetKey>,
): { target: PlanetKey; separation: number } | null => {
  let best: { target: PlanetKey; separation: number } | null = null
  for (const target of NATAL_TARGETS) {
    if (cuspUncertain.has(target)) continue
    const pos = chart.positions[target]
    if (!pos || typeof pos.sign !== 'string' || typeof pos.degreeInSign !== 'number') continue
    const lon = absLongitudeFromSign(pos.sign, pos.degreeInSign)
    if (lon === null) continue
    const sep = angularDistance(lon, lunationLongitude)
    if (sep > orbForTarget(target)) continue
    if (best === null || sep < best.separation) {
      best = { target, separation: sep }
    }
  }
  return best
}

export const selectLunarEventOnNatal = (
  input: SelectorInput,
): ActiveInsight[] => {
  const lunation = input.lunation
  if (!lunation) return []
  if (!input.chart) return []
  if (input.chart.chartIntegrity === 'partial') return []
  if (!inActiveWindow(input.now, lunation.dateUTC, lunation.isEclipse)) {
    return []
  }

  const cuspUncertain = new Set<PlanetKey>(input.chart.cuspUncertainBodies)
  const contact = findContact(input.chart, lunation.absLongitude, cuspUncertain)
  if (!contact) return []

  const templateId = `lunar-event-${lunation.event}-on-natal-${contact.target}`
  const template = getInsightTemplate(templateId)
  if (!template || template.type !== 'lunar-event-on-natal') {
    console.warn(`[selectLunarEventOnNatal] catalog gap: ${templateId}`)
    return []
  }

  const tier = resolveCopyTier(input.chart)
  if (tier === null) return []

  const body = getCopy(template, tier, input.lang, {
    deixis: lunation.deixis ?? 'exact-day',
  })
  if (!body) {
    console.warn(`[selectLunarEventOnNatal] copy gap: ${templateId} @ ${tier}`)
    return []
  }

  // Spec §5 Tier-of-relevance: 8 baseline; lift to 9 when the lunation is
  // eclipse-grade AND contact is to Sun or Moon.
  const luminaryHit = contact.target === 'sun' || contact.target === 'moon'
  const priority = lunation.isEclipse && luminaryHit ? 9 : 8

  // eventKey scoped to the lunation date so eclipses lingering ±7 days share
  // one key. Phase 4c's persistence upserts on (userId, eventKey).
  const eventKey = `${templateId}@${lunation.dateUTC.slice(0, 10)}`
  // Window fields per spec: `exactAt` = lunation instant; `windowStart` =
  // lunation − 2d (normal) or − 7d (eclipse), `windowEnd` = the mirror. These
  // are the same brackets the active-window predicate above checks; we
  // surface them on `contextJson` so the Eco card's date line can render
  // *May 10 – 15. Closest May 13.* for an eclipse, or just *May 13* for a
  // lunation whose ±2-day window collapses on the same date as exact.
  const lunationMs = Date.parse(lunation.dateUTC)
  const halfWindowMs = lunation.isEclipse ? ECLIPSE_WINDOW_MS : NORMAL_WINDOW_MS
  const windowStart = new Date(lunationMs - halfWindowMs).toISOString()
  const windowEnd = new Date(lunationMs + halfWindowMs).toISOString()
  return [
    {
      templateId,
      phase: null,
      eventKey,
      cadenceKey: buildCadenceKey(eventKey, templateId, null),
      copy: { title: getTitle(template, input.lang), body },
      contextJson: {
        event: lunation.event,
        natalTarget: { kind: 'planet', key: contact.target },
        separation: contact.separation,
        isEclipse: lunation.isEclipse,
        tier,
        windowStart,
        windowEnd,
        exactAt: lunation.dateUTC,
      },
      priority,
      tier: input.tier,
    },
  ]
}
