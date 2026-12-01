import {
  getAspects,
  getTransitsInHouses,
  type AspectInOrb,
  type PlanetKey,
} from '@tides/astro'
import { getCopy } from '../../get-copy'
import { getTitle } from '../../get-title'
import { getInsightTemplate } from '../../get-template'
import { buildCadenceKey } from '../helpers/cadence-key'
import { resolveCopyTier } from '../helpers/chart-tier'
import { isAspectFreeTier, surfacesForFree } from '../helpers/tier-gate'
import type { ActiveInsight, SelectorInput } from '../types'
import type { GetCopyOptions, HouseNumber } from '../../types'

const isPersonalTransit = (planet: PlanetKey): boolean =>
  planet === 'sun' ||
  planet === 'moon' ||
  planet === 'mercury' ||
  planet === 'venus' ||
  planet === 'mars'

// Project the orb-entry / orb-exit / exact instants for a transit-aspect-to-
// natal row, anchored on `now`. Returns ISO strings for the Eco card's date
// line, or `null` for each field when the geometry can't support a projection.
//
// Method: linearise `separation` against the daily change implied by today vs
// tomorrow's positions. The aspect engine already encodes that change via
// `exactInDays` (= todaySeparation / dailyChange for applying, with the
// inverse sign for separating). We invert to recover the per-day rate, then
// fan out symmetrically to the orb boundary on each side of exact.
//
// Guards:
//   - `exactInDays` undefined (e.g. Mercury / Mars near a station): the rate
//     is unrecoverable; surface all three fields as `null`. The card omits
//     dating rather than render something fabricated. Pillar I — silence
//     over a misleading date.
//   - Mars-near-station fallback: when the linearisation yields an absurd
//     orb-to-orb span (> 30 days), clip the window to ±2 days around exact.
//     A 30° / 1d Mars retrograde swing produces a tiny `dailyChange` and a
//     huge implied span; clipping keeps the felt-window honest to ~1-day
//     precision per spec §window-rules.
//   - Moon-as-transit: the engine emits Moon aspects with a 1° orb and ~13°/d
//     speed, so the orb-to-orb span is ~3 hours. Per spec the felt arc
//     collapses to a single calendar day — when the projected window
//     straddles two days we round both endpoints onto the same day as
//     `exactAt`.
const MARS_DEGENERATE_SPAN_DAYS = 30
const MARS_CLIP_HALF_DAYS = 2
const MS_PER_DAY = 24 * 60 * 60 * 1000

const projectAspectWindow = (
  aspect: AspectInOrb,
  now: Date,
): {
  windowStart: string | null
  windowEnd: string | null
  exactAt: string | null
} => {
  const empty = { windowStart: null, windowEnd: null, exactAt: null }
  if (aspect.exactInDays === undefined || !Number.isFinite(aspect.exactInDays)) {
    return empty
  }
  if (!Number.isFinite(aspect.separation) || !Number.isFinite(aspect.orb)) {
    return empty
  }

  const nowMs = now.getTime()
  const exactMs = nowMs + aspect.exactInDays * MS_PER_DAY
  // |separation / exactInDays| is the per-day rate the aspect engine observed.
  // When exactInDays is microscopic the rate explodes; clamp the floor to
  // avoid dividing by ~0 below.
  const rateDegPerDay = Math.abs(aspect.separation / aspect.exactInDays)
  if (!Number.isFinite(rateDegPerDay) || rateDegPerDay <= 0) return empty

  let halfSpanDays = aspect.orb / rateDegPerDay

  // Mars-near-station guard. A retrograde body slowing to ~0°/day inflates
  // halfSpanDays without bound. Clip to ±2d so the date line reads honestly.
  if (halfSpanDays * 2 > MARS_DEGENERATE_SPAN_DAYS) {
    halfSpanDays = MARS_CLIP_HALF_DAYS
  }

  let startMs = exactMs - halfSpanDays * MS_PER_DAY
  let endMs = exactMs + halfSpanDays * MS_PER_DAY

  // Moon collapses to a single calendar day. Compare YYYY-MM-DD slices on
  // ISO strings — the renderer reads the date line in local format but the
  // UTC slice is stable enough to decide "same day or not".
  if (aspect.transitPlanet === 'moon') {
    const exactDate = new Date(exactMs).toISOString().slice(0, 10)
    const startDate = new Date(startMs).toISOString().slice(0, 10)
    const endDate = new Date(endMs).toISOString().slice(0, 10)
    if (startDate !== exactDate || endDate !== exactDate) {
      startMs = exactMs
      endMs = exactMs
    }
  }

  return {
    windowStart: new Date(startMs).toISOString(),
    windowEnd: new Date(endMs).toISOString(),
    exactAt: new Date(exactMs).toISOString(),
  }
}

const computePriority = (args: {
  aspect: AspectInOrb
  isAngleTarget: boolean
}): number => {
  let p = 6
  const exactInDays = args.aspect.exactInDays
  if (exactInDays !== undefined && Math.abs(exactInDays) <= 1.5) p += 2
  const tp = args.aspect.transitPlanet
  const isLuminaryTransit = tp === 'sun' || tp === 'moon'
  const isLuminaryNatal =
    args.aspect.natalTarget.kind === 'planet' &&
    (args.aspect.natalTarget.key === 'sun' ||
      args.aspect.natalTarget.key === 'moon')
  if (isLuminaryTransit || isLuminaryNatal) p += 1
  if (args.isAngleTarget) p += 1
  return p
}

export const selectTransitAspectToNatal = (
  input: SelectorInput,
): ActiveInsight[] => {
  // Free-tier entitlement gate: this is a natal-only family (a transit
  // aspecting a natal body) with no collective variant, so a free entitlement
  // withholds it entirely. The chart is still computed upstream — only the
  // surface is suppressed — so a premium upgrade lights it up with no
  // recompute. `surfacesForFree` is false for this family. (This is a distinct
  // axis from `isAspectFreeTier` below, which restricts the planet set.)
  if (input.tier === 'free' && !surfacesForFree('transit-aspect-to-natal')) {
    return []
  }

  if (!input.chart) return []
  if (input.chart.chartIntegrity === 'partial') return []
  if (!input.nextDayTransits) return []

  const tier = resolveCopyTier(input.chart)
  if (tier === null) return []

  const aspects = getAspects(input.transitAbsLongitudes, input.chart, {
    nextDayTransits: input.nextDayTransits,
  })
  if (aspects.length === 0) return []

  const cuspUncertain = new Set<PlanetKey>(input.chart.cuspUncertainBodies)

  // Compute transits-in-houses once for Full tier byHouse overlays.
  let housesByPlanet: Partial<Record<PlanetKey, HouseNumber>> = {}
  if (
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

  const out: ActiveInsight[] = []
  for (const aspect of aspects) {
    // Free-tier filter (and personal-only filter — the engine emits Jupiter /
    // Saturn rows since the chart carries those bodies, but the catalog never
    // authors them at v1).
    if (!isPersonalTransit(aspect.transitPlanet)) continue
    if (!isAspectFreeTier(aspect.transitPlanet, aspect.natalTarget)) continue
    // A transit conjuncting its own natal position (solar/lunar return) has
    // no catalog template in this family — drop it silently rather than
    // warn on every user's birthday and every lunar month. The engine still
    // emits these rows for consumers that do author them (getWeeklyTransits'
    // Saturn-return stationing detection).
    if (
      aspect.natalTarget.kind === 'planet' &&
      aspect.natalTarget.key === aspect.transitPlanet
    ) {
      continue
    }
    // dsc/ic angle pairs are catalog-silent — see spec §6.
    if (
      aspect.natalTarget.kind === 'angle' &&
      (aspect.natalTarget.key === 'dsc' || aspect.natalTarget.key === 'ic')
    ) {
      continue
    }
    if (aspect.phase === 'unknown') {
      console.warn(
        `[selectTransitAspectToNatal] phase=unknown: ${aspect.transitPlanet} ${aspect.aspectType} ${aspect.natalTarget.key}`,
      )
      continue
    }
    // Cusp-uncertain natal-target body → drop matching row.
    if (
      aspect.natalTarget.kind === 'planet' &&
      cuspUncertain.has(aspect.natalTarget.key)
    ) {
      continue
    }

    const targetKey = aspect.natalTarget.key
    const templateId = `transit-aspect-${aspect.transitPlanet}-${targetKey}-${aspect.aspectType}`
    const template = getInsightTemplate(templateId)
    if (!template || template.type !== 'transit-aspect-to-natal') {
      // Catalog gap — would route through the archetype layer if `getCopy`
      // had a template handle. Without a registered template we cannot ask
      // for copy; drop silently per charter §3.
      console.warn(
        `[selectTransitAspectToNatal] catalog gap: ${templateId}`,
      )
      continue
    }

    const natalHouse = housesByPlanet[aspect.transitPlanet]
    const copyOptions: GetCopyOptions = {
      phase: aspect.phase,
      housesReliable: input.chart.housesReliable,
    }
    if (natalHouse !== undefined) copyOptions.natalHouse = natalHouse
    const body = getCopy(template, tier, input.lang, copyOptions)
    if (!body) {
      console.warn(
        `[selectTransitAspectToNatal] copy gap: ${templateId} @ ${tier} ${aspect.phase}`,
      )
      continue
    }

    const isAngleTarget = aspect.natalTarget.kind === 'angle'
    const priority = computePriority({
      aspect,
      isAngleTarget,
    })

    const eventKey = templateId
    const projection = projectAspectWindow(aspect, input.now)
    out.push({
      templateId,
      phase: aspect.phase,
      eventKey,
      cadenceKey: buildCadenceKey(eventKey, templateId, aspect.phase),
      copy: { title: getTitle(template, input.lang), body },
      contextJson: {
        transitPlanet: aspect.transitPlanet,
        natalTarget: aspect.natalTarget,
        aspectType: aspect.aspectType,
        phase: aspect.phase,
        separation: aspect.separation,
        orb: aspect.orb,
        exactInDays: aspect.exactInDays ?? null,
        natalHouse: natalHouse ?? null,
        tier,
        windowStart: projection.windowStart,
        windowEnd: projection.windowEnd,
        exactAt: projection.exactAt,
      },
      priority,
      tier: input.tier,
    })
  }

  return out
}
