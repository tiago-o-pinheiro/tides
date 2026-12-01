import { getInsightTemplate } from '../get-template'
import type { InsightType } from '../types'
import { isInCooldown } from './helpers/cadence-key'
import { selectCurrentMoonMood } from './selectors/current-moon-mood'
import { selectInnerPlanetInSign } from './selectors/inner-planet-in-sign'
import { selectLunarEventOnNatal } from './selectors/lunar-event-on-natal'
import { selectMercuryRetrograde } from './selectors/mercury-retrograde'
import { selectSeasonalSunSign } from './selectors/seasonal-sun-sign'
import { selectTransitAspectToNatal } from './selectors/transit-aspect-to-natal'
import type { ActiveInsight, SelectorInput } from './types'

const COOLDOWN_EXEMPT_TYPES: ReadonlySet<InsightType> = new Set([
  'current-moon-mood',
  'seasonal-sun-sign',
  'inner-planet-in-sign',
  'transit-aspect-to-natal',
  'lunar-event-on-natal',
  'mercury-retrograde',
])

const isCooldownExemptType = (type: InsightType): boolean =>
  COOLDOWN_EXEMPT_TYPES.has(type)

export const selectActiveInsights = (input: SelectorInput): ActiveInsight[] => {
  const candidates: ActiveInsight[] = []

  candidates.push(...selectCurrentMoonMood(input))
  candidates.push(...selectSeasonalSunSign(input))
  candidates.push(...selectInnerPlanetInSign(input))
  candidates.push(...selectMercuryRetrograde(input))
  candidates.push(...selectLunarEventOnNatal(input))
  candidates.push(...selectTransitAspectToNatal(input))

  const recent = input.recentSurfaces ?? []
  if (recent.length === 0) return candidates

  return candidates.filter((c) => {
    const template = getInsightTemplate(c.templateId)
    if (template && isCooldownExemptType(template.type)) return true
    return !isInCooldown(c, input.now, recent)
  })
}
