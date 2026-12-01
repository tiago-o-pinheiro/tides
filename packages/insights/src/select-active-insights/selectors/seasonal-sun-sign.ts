import {
  DEFAULT_ASPECT_ORBS,
  getAspects,
  getSignWindow,
  getTransitsInHouses,
  type AspectInOrb,
  type NatalChart,
} from '@tides/astro'
import { getCopy } from '../../get-copy'
import { getTitle } from '../../get-title'
import { getInsightTemplate } from '../../get-template'
import { buildCadenceKey } from '../helpers/cadence-key'
import { resolveCopyTier } from '../helpers/chart-tier'
import { toCatalogSign } from '../helpers/sign'
import { windowPhase } from '../helpers/window-phase'
import type { ActiveInsight, SelectorInput } from '../types'
import type { GetCopyOptions, HouseNumber } from '../../types'

const SUN_SUN_ORB = 3
const SUN_MOON_ORB = 1

const detectLuminaryContact = (
  chart: NatalChart,
  transitSunLon: number | undefined,
): 'sun' | 'moon' | undefined => {
  if (transitSunLon === undefined) return undefined
  const aspects: AspectInOrb[] = getAspects(
    { sun: transitSunLon },
    chart,
    { orbs: { ...DEFAULT_ASPECT_ORBS, conjunction: SUN_SUN_ORB } },
  )
  for (const a of aspects) {
    if (a.transitPlanet !== 'sun') continue
    if (a.aspectType !== 'conjunction') continue
    if (a.natalTarget.kind !== 'planet') continue
    if (a.natalTarget.key === 'sun' && a.separation <= SUN_SUN_ORB) return 'sun'
    if (a.natalTarget.key === 'moon' && a.separation <= SUN_MOON_ORB) {
      return 'moon'
    }
  }
  return undefined
}

export const selectSeasonalSunSign = (input: SelectorInput): ActiveInsight[] => {
  const sunSign = toCatalogSign(input.sky.positions.sun.sign)
  if (sunSign === null) return []

  const templateId = `seasonal-sun-${sunSign}`
  const template = getInsightTemplate(templateId)
  if (!template || template.type !== 'seasonal-sun-sign') {
    console.warn(`[selectSeasonalSunSign] catalog gap: ${templateId}`)
    return []
  }

  const phase = windowPhase(input.sky.positions.sun.degree)
  // Active astrology always resolves the single full copy catalog. Resolver
  // entitlement remains a separate surface gate.
  const tier = resolveCopyTier(input.chart)
  if (tier === null) return []

  // Per spec §2 Edge cases: drop the luminary-contact variant when natal Sun
  // is in cusp-uncertain bodies — the contact pivots on Sun's sign assignment.
  let luminaryContact: 'sun' | 'moon' | undefined
  let cuspUncertain = false
  let natalHouse: HouseNumber | undefined

  if (input.chart) {
    const sunCuspUncertain = input.chart.cuspUncertainBodies.includes('sun')
    cuspUncertain = sunCuspUncertain
    if (!sunCuspUncertain) {
      luminaryContact = detectLuminaryContact(
        input.chart,
        input.transitAbsLongitudes.sun,
      )
    }
    if (
      input.chart.housesReliable &&
      input.natalHouseCusps &&
      input.natalHouseCusps.length === 12
    ) {
      const houses = getTransitsInHouses(input.chart, input.transitAbsLongitudes, {
        natalHouseCusps: input.natalHouseCusps,
      })
      const sunHouse = houses.find((h) => h.transitPlanet === 'sun')
      if (sunHouse) natalHouse = sunHouse.natalHouse as HouseNumber
    }
  }

  const copyOptions: GetCopyOptions = {
    windowPhase: phase,
    housesReliable: input.chart?.housesReliable ?? false,
    cuspUncertain,
  }
  if (natalHouse !== undefined) copyOptions.natalHouse = natalHouse
  if (luminaryContact !== undefined) copyOptions.luminaryContact = luminaryContact
  const body = getCopy(template, tier, input.lang, copyOptions)
  if (!body) {
    console.warn(
      `[selectSeasonalSunSign] copy gap: ${templateId} @ ${tier} ${phase}`,
    )
    return []
  }

  // Spec §2 Tier-of-relevance: 3 baseline, lift to 5 when a luminary-contact
  // variant fires — it stops being generic seasonal and becomes a personal
  // natal contact riding the seasonal carrier.
  const priority = luminaryContact ? 5 : 3

  // Sign-occupancy window: most-recent Sun ingress → next Sun ingress
  // (~30 days). `getSignWindow` walks the ephemeris on either side of `now`
  // and binary-refines to ~1-hour precision. `exactAt` stays `null` — being-
  // in-a-sign has no peak instant.
  const { windowStart, windowEnd } = getSignWindow('sun', input.now)

  // Date-shifted eventKey — civilDayKey is the persistence anchor; `now` is
  // real-now (post-2026-05-19 fix). See `current-moon-mood.ts` for the
  // rationale. Without the date shift, the variant-level 14-day cooldown
  // silenced this pinned seasonal baseline after the first surfacing even
  // while the Sun remained in the same sign — a Cancer-season user on day 2
  // would see the empty state. Same civil day still collapses to the same
  // key (no pull-to-refresh duplicates); tomorrow re-fires fresh. The
  // 2026-05-19 follow-up fix swapped `now.toISOString()` for an explicit
  // civilDayKey so the suffix stays civil-day-stable while sky reads run on
  // real-now (so Sun-ingress days flip cards at the actual ingress instant,
  // not at midnight local).
  const eventKey = `${templateId}@${input.civilDayKey}`
  // New full charts never carry cusp uncertainty.
  const cuspTitleActive = false
  return [
    {
      templateId,
      phase,
      eventKey,
      cadenceKey: buildCadenceKey(eventKey, templateId, phase),
      copy: { title: getTitle(template, input.lang, { cuspUncertain: cuspTitleActive }), body },
      contextJson: {
        sign: sunSign,
        windowPhase: phase,
        luminaryContact: luminaryContact ?? null,
        cuspUncertain,
        natalHouse: natalHouse ?? null,
        tier,
        windowStart,
        windowEnd,
        exactAt: null,
      },
      priority,
      tier: input.tier,
    },
  ]
}
