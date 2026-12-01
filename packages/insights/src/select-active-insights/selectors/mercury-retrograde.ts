import { getCopy } from '../../get-copy'
import { getTitle } from '../../get-title'
import { getInsightTemplate } from '../../get-template'
import { buildCadenceKey } from '../helpers/cadence-key'
import { resolveCopyTier } from '../helpers/chart-tier'
import { toCatalogSign } from '../helpers/sign'
import type { ActiveInsight, RetrogradeStation, SelectorInput } from '../types'

const STATION_PRIORITY: Record<RetrogradeStation, number> = {
  'pre-shadow': 2,
  'stationing-rx': 5,
  'mid-rx': 3,
  'stationing-direct': 5,
  'post-shadow': 2,
}

const MS_PER_DAY = 24 * 60 * 60 * 1000
const CYCLE_BUCKET_DAYS = 3
const CYCLE_BUCKET_MS = CYCLE_BUCKET_DAYS * MS_PER_DAY
const BUCKET_CENTER_OFFSET_MS = MS_PER_DAY / 2

const cycleKeyFromAnchor = (cycleAnchor: Date): string => {
  const bucketIndex = Math.round(
    (cycleAnchor.getTime() - BUCKET_CENTER_OFFSET_MS) / CYCLE_BUCKET_MS,
  )
  const bucketCenterMs =
    bucketIndex * CYCLE_BUCKET_MS + BUCKET_CENTER_OFFSET_MS
  return new Date(bucketCenterMs).toISOString().slice(0, 10)
}

const cycleKeyFallback = (now: Date): string => {
  const year = now.getUTCFullYear()
  const monthBucket = Math.floor(now.getUTCMonth() / 4)
  return `${year}-${monthBucket}`
}

export const selectMercuryRetrograde = (
  input: SelectorInput,
): ActiveInsight[] => {
  const station = input.mercuryStation
  if (!station) return []

  const templateId = `mercury-retrograde-${station}`
  const template = getInsightTemplate(templateId)
  if (!template || template.type !== 'mercury-retrograde') {
    console.warn(`[selectMercuryRetrograde] catalog gap: ${templateId}`)
    return []
  }

  // Even sky-only families belong to the optional astrology layer. Requiring
  // a full chart here makes incomplete and opted-out callers fail closed.
  const tier = resolveCopyTier(input.chart)
  if (tier === null) return []
  const body = getCopy(template, tier, input.lang)
  if (!body) {
    console.warn(
      `[selectMercuryRetrograde] copy gap: ${templateId} @ ${tier}`,
    )
    return []
  }

  const cycleAnchor = input.mercuryCycleAnchor
  const cycleKey =
    cycleAnchor instanceof Date
      ? cycleKeyFromAnchor(cycleAnchor)
      : cycleKeyFallback(input.now)
  const mercuryPos = input.sky.positions.mercury
  const sign = mercuryPos ? toCatalogSign(mercuryPos.sign) : null

  const eventKey = `${templateId}@${cycleKey}`
  // Window fields per spec — Mercury Rx window is station-rx → station-direct
  // (the felt arc of the retrograde), with `exactAt: null` because Rx has no
  // single peak. The cycle's opening station instant now arrives via
  // `mercuryCycleAnchor` (Phase 4c → `detectMercuryCycle`) and keys the
  // eventKey above; we still expose `null` for the dated window fields because
  // the Eco card's Mercury Rx whisper is calendar-aware in its body copy
  // ("until [date]" / "now stationing") rather than via a window line. Pillar I
  // — silence over a misleading date.
  return [
    {
      templateId,
      phase: station,
      eventKey,
      cadenceKey: buildCadenceKey(eventKey, templateId, station),
      copy: { title: getTitle(template, input.lang), body },
      contextJson: {
        station,
        sign,
        tier,
        windowStart: null,
        windowEnd: null,
        exactAt: null,
      },
      priority: STATION_PRIORITY[station],
      tier: input.tier,
    },
  ]
}
