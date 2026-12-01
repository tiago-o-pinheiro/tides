import { type DaylightTrend } from '@tides/astro'
import { ESSAY_MOOD_WORDS, type EssayTag, type Models } from '@tides/models'
import { fnv1a } from '@tides/patterns'
import { sizes } from '@tides/styleguide'
import { currentLocalWeek, localWeekKey } from '../../lib/local-week'
import { type AffectReading } from '../components/affect-map/lib/affect-map.types'

export const ESSAY_TIER_ORDER = {
  withLeader: ['mood', 'light', 'general'],
  withoutLeader: ['general', 'light'],
} as const

type EssayTier = (typeof ESSAY_TIER_ORDER.withLeader)[number]

export type SelectEssayCardsInput = {
  essays: readonly Models.Essay[]
  states: readonly Models.EssayState[]
  affectReading: Pick<AffectReading, 'sentence'>
  daylightTrend: DaylightTrend | null
  userSalt: number
  now: Date
  safetyActive: boolean
}

export type EssayCards = {
  plate: Models.Essay | null
  kept: Models.Essay[]
  keptFull: boolean
}

export const selectKeptEssayCards = (
  essays: readonly Models.Essay[],
  states: readonly Models.EssayState[],
): Pick<EssayCards, 'kept' | 'keptFull'> => {
  const stateById = new Map(states.map((state) => [state.essayId, state]))
  const keptInOrder = essays
    .filter((essay) => stateById.get(essay.id)?.pinnedAt != null)
    .sort(
      (a, b) =>
        Date.parse(stateById.get(a.id)?.pinnedAt ?? '') -
        Date.parse(stateById.get(b.id)?.pinnedAt ?? ''),
    )
  const keptLimit = sizes.you.essay.keptLimit
  return {
    kept: keptInOrder.slice(0, keptLimit),
    keptFull: keptInOrder.length >= keptLimit,
  }
}

export const essaySaltOf = (userId: string): number => fnv1a(userId)

const leaderTagOf = (sentence: AffectReading['sentence']): EssayTag | null =>
  sentence.kind === 'one' || sentence.kind === 'two'
    ? `mood:${ESSAY_MOOD_WORDS[sentence.w1]}`
    : null

const lightTagOf = (trend: DaylightTrend | null): EssayTag | null =>
  trend === 'shortening' || trend === 'lengthening' ? `light:${trend}` : null

const tagOfTier = (
  tier: EssayTier,
  leaderTag: EssayTag | null,
  lightTag: EssayTag | null,
): EssayTag | null => {
  switch (tier) {
    case 'mood':
      return leaderTag
    case 'light':
      return lightTag
    case 'general':
      return 'general'
  }
}

const tiersFor = (input: SelectEssayCardsInput): readonly EssayTag[] => {
  const leaderTag = leaderTagOf(input.affectReading.sentence)
  const lightTag = lightTagOf(input.daylightTrend)
  const order = leaderTag === null ? ESSAY_TIER_ORDER.withoutLeader : ESSAY_TIER_ORDER.withLeader
  return (order as readonly EssayTier[])
    .map((tier) => tagOfTier(tier, leaderTag, lightTag))
    .filter((tag): tag is EssayTag => tag !== null)
}

const momentOf = (moment: string | null | undefined): number =>
  moment == null ? Number.NaN : Date.parse(moment)

const before = (moment: string | null | undefined, threshold: number): boolean =>
  momentOf(moment) < threshold

const atOrAfter = (moment: string | null | undefined, threshold: number): boolean =>
  momentOf(moment) >= threshold

const rankWithinWeek = (weekSalt: number, essay: Models.Essay): number =>
  fnv1a(`${weekSalt}:${essay.id}`)

const pickFor = (
  pool: readonly Models.Essay[],
  tiers: readonly EssayTag[],
  weekSalt: number,
): Models.Essay | null => {
  for (const tag of tiers) {
    const matching = pool.filter((essay) => essay.tags.includes(tag))
    if (matching.length === 0) continue
    return matching.reduce((best, essay) => {
      const bestRank = rankWithinWeek(weekSalt, best)
      const rank = rankWithinWeek(weekSalt, essay)
      if (rank !== bestRank) return rank < bestRank ? essay : best
      return essay.id < best.id ? essay : best
    })
  }
  return null
}

export const selectEssayCards = (input: SelectEssayCardsInput): EssayCards => {
  const { weekStart } = currentLocalWeek(input.now)
  const weekStartMs = weekStart.getTime()
  const stateById = new Map(input.states.map((state) => [state.essayId, state]))

  const { kept, keptFull } = selectKeptEssayCards(input.essays, input.states)

  if (input.safetyActive) return { plate: null, kept, keptFull }

  const pool = input.essays.filter((essay) => {
    const state = stateById.get(essay.id)
    return (
      !before(state?.pinnedAt, weekStartMs) &&
      !before(state?.dismissedAt, weekStartMs) &&
      !atOrAfter(state?.releasedAt, weekStartMs)
    )
  })
  const spent = pool.some((essay) => {
    const state = stateById.get(essay.id)
    return atOrAfter(state?.pinnedAt, weekStartMs) || atOrAfter(state?.dismissedAt, weekStartMs)
  })
  if (spent) return { plate: null, kept, keptFull }

  const weekSalt = fnv1a(`${input.userSalt}:${localWeekKey(weekStart)}`)
  return { plate: pickFor(pool, tiersFor(input), weekSalt), kept, keptFull }
}
