import { getSignWindow, getTransitsInHouses } from '@tides/astro'
import { getCopy } from '../../get-copy'
import { getTitle } from '../../get-title'
import { getInsightTemplate } from '../../get-template'
import { buildCadenceKey } from '../helpers/cadence-key'
import { resolveCopyTier } from '../helpers/chart-tier'
import { toCatalogSign } from '../helpers/sign'
import type { ActiveInsight, SelectorInput } from '../types'
import type { GetCopyOptions, HouseNumber } from '../../types'

export const selectCurrentMoonMood = (input: SelectorInput): ActiveInsight[] => {
  const moonSign = toCatalogSign(input.sky.positions.moon.sign)
  if (moonSign === null) return []

  const templateId = `current-moon-mood-${moonSign}`
  const template = getInsightTemplate(templateId)
  if (!template || template.type !== 'current-moon-mood') {
    console.warn(`[selectCurrentMoonMood] catalog gap: ${templateId}`)
    return []
  }

  // Natal completeness is independent from entitlement: active astrology
  // always resolves the single full copy catalog.
  const tier = resolveCopyTier(input.chart)
  if (tier === null) return []

  // A byNatalHouse overlay needs the transit Moon's natal house. Missing cusps
  // skip only that overlay; `resolveCopyTier` has already rejected old partial
  // charts.
  let natalHouse: HouseNumber | undefined
  if (
    input.chart &&
    input.chart.housesReliable &&
    input.natalHouseCusps &&
    input.natalHouseCusps.length === 12
  ) {
    const houses = getTransitsInHouses(input.chart, input.transitAbsLongitudes, {
      natalHouseCusps: input.natalHouseCusps,
    })
    const moonHouse = houses.find((h) => h.transitPlanet === 'moon')
    if (moonHouse) natalHouse = moonHouse.natalHouse as HouseNumber
  }

  const copyOptions: GetCopyOptions = {
    housesReliable: input.chart?.housesReliable ?? false,
  }
  if (natalHouse !== undefined) copyOptions.natalHouse = natalHouse
  const body = getCopy(template, tier, input.lang, copyOptions)
  if (!body) {
    console.warn(`[selectCurrentMoonMood] copy gap: ${templateId} @ ${tier}`)
    return []
  }

  // Date-shifted eventKey — civilDayKey is the persistence anchor; `now` is
  // real-now (post-2026-05-19 fix). Anchoring on the civil day collapses
  // intra-day pull-to-refreshes onto a single key (no duplicate rows), while
  // tomorrow's surfacing produces a distinct cadence key and fires fresh.
  // Without the date shift, the variant-level 14-day cooldown silenced the
  // always-on baseline after day 1 even while the Moon remained in the same
  // sign — live-consistent on Tiago's Full-tier account 2026-05-19. The
  // 2026-05-19 follow-up fix swapped `now.toISOString()` (which was actually
  // civil-day-start pre-fix, then drifted to real-now post-fix) for an
  // explicit civilDayKey so the suffix stays civil-day-stable regardless of
  // what wall-clock instant `now` carries. The original bug: Eco card was
  // rendering yesterday's moon sign for the rest of any moon-ingress day.
  const eventKey = `${templateId}@${input.civilDayKey}`
  // Window fields for the Eco card's date line. Moon-mood is a sign-occupancy
  // family: the active window is the Moon's current contiguous occupancy of
  // `moonSign` — the most-recent ingress → the next egress, computed by
  // `getSignWindow` via a ±200-day binary search on the ephemeris. `exactAt`
  // stays `null` (there is no "peak" instant for being-in-a-sign).
  const { windowStart, windowEnd } = getSignWindow('moon', input.now)
  return [
    {
      templateId,
      phase: null,
      eventKey,
      cadenceKey: buildCadenceKey(eventKey, templateId, null),
      copy: { title: getTitle(template, input.lang), body },
      contextJson: {
        sign: moonSign,
        natalHouse: natalHouse ?? null,
        tier,
        windowStart,
        windowEnd,
        exactAt: null,
      },
      // Spec §1 — always-on baseline at 3/10.
      priority: 3,
      tier: input.tier,
    },
  ]
}
