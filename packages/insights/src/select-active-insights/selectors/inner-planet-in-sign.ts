import { getSignWindow, getTransitsInHouses, type PlanetKey } from '@tides/astro'
import { getCopy } from '../../get-copy'
import { getTitle } from '../../get-title'
import { getInsightTemplate } from '../../get-template'
import { buildCadenceKey } from '../helpers/cadence-key'
import { resolveCopyTier } from '../helpers/chart-tier'
import { toCatalogSign } from '../helpers/sign'
import { windowPhase } from '../helpers/window-phase'
import type { ActiveInsight, SelectorInput } from '../types'
import type { GetCopyOptions, HouseNumber, InnerPlanet } from '../../types'

const INNER_PLANETS: ReadonlyArray<InnerPlanet> = ['mercury', 'venus', 'mars']

export const selectInnerPlanetInSign = (
  input: SelectorInput,
): ActiveInsight[] => {
  const tier = resolveCopyTier(input.chart)
  if (tier === null) return []
  const out: ActiveInsight[] = []

  let housesByPlanet: Partial<Record<PlanetKey, HouseNumber>> = {}
  if (
    input.chart &&
    input.chart.housesReliable &&
    input.natalHouseCusps &&
    input.natalHouseCusps.length === 12
  ) {
    const houses = getTransitsInHouses(input.chart, input.transitAbsLongitudes, {
      natalHouseCusps: input.natalHouseCusps,
    })
    for (const h of houses) {
      housesByPlanet[h.transitPlanet] = h.natalHouse as HouseNumber
    }
  }

  for (const planet of INNER_PLANETS) {
    const pos = input.sky.positions[planet]
    if (!pos) continue
    const sign = toCatalogSign(pos.sign)
    if (sign === null) continue

    const templateId = `inner-planet-${planet}-in-${sign}`
    const template = getInsightTemplate(templateId)
    if (!template || template.type !== 'inner-planet-in-sign') {
      console.warn(`[selectInnerPlanetInSign] catalog gap: ${templateId}`)
      continue
    }

    const phase = windowPhase(pos.degree)

    // Historical uncertain charts are decoded defensively but never qualify
    // as complete full charts in the active pipeline.
    let cuspUncertain = false
    let natalHouse: HouseNumber | undefined
    if (input.chart) {
      cuspUncertain = input.chart.cuspUncertainBodies.includes(planet)
      natalHouse = housesByPlanet[planet]
    }

    const copyOptions: GetCopyOptions = {
      housesReliable: input.chart?.housesReliable ?? false,
      cuspUncertain,
    }
    if (natalHouse !== undefined) copyOptions.natalHouse = natalHouse
    const body = getCopy(template, tier, input.lang, copyOptions)
    if (!body) {
      console.warn(
        `[selectInnerPlanetInSign] copy gap: ${templateId} @ ${tier}`,
      )
      continue
    }

    // Spec §3 Tier-of-relevance: 4 baseline, lift to 5 at the early phase
    // (ingress is the most felt moment of the cycle).
    const priority = phase === 'early' ? 5 : 4

    // Sign-occupancy window for this inner planet. Mercury moves ~1.4°/day,
    // Mars ~0.5°/day; `getSignWindow` does a coarse linear walk seeded from
    // each body's mean speed, then binary-refines to ~1-hour precision. At v1
    // we do not model multi-pass retrograde re-entry — the window represents
    // the current contiguous forward occupancy and the spec accepts the small
    // drift in retrograde edge cases (charter-locked).
    const { windowStart, windowEnd } = getSignWindow(planet, input.now)

    const eventKey = templateId
    // New full charts never carry cusp uncertainty.
    const cuspTitleActive =
      false
    out.push({
      templateId,
      phase,
      eventKey,
      cadenceKey: buildCadenceKey(eventKey, templateId, phase),
      copy: { title: getTitle(template, input.lang, { cuspUncertain: cuspTitleActive }), body },
      contextJson: {
        planet,
        sign,
        windowPhase: phase,
        cuspUncertain,
        natalHouse: natalHouse ?? null,
        tier,
        windowStart,
        windowEnd,
        exactAt: null,
      },
      priority,
      tier: input.tier,
    })
  }

  return out
}
