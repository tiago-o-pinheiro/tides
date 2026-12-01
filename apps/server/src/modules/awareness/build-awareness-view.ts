import {
  applyClaims,
  dayKeyToEpochDay,
  epochDayToDayKey,
  pickDaily,
  selectResting,
  selectSurfaced,
  type AwarenessRepository,
  type Surfaced,
} from '@tides/awareness-engine'
import { type Models } from '@tides/models'
import { toImpression, type ImpressionDraft } from './adapters/to-impression'
import {
  loadEvidenceEntries as loadEvidenceEntriesFromDb,
  type EvidenceEntry,
} from './repositories/awareness-events.repository'
import { AWARENESS_LOOKBACK_DAYS } from './repositories/awareness-events.repository'
import { PrismaAwarenessOpportunityRepository, type AwarenessOpportunityStore } from './repositories/awareness-opportunity.repository'
import { type AwarenessStateStore } from './repositories/awareness-state.repository'
import { isAwarenessOfferable } from './adapters/awareness-consent.adapter'
import { PrismaAwarenessConsentRepository, type AwarenessConsentStore } from './repositories/awareness-consent.repository'
import { CADENCE_POLICY, AWARENESS_SURFACING_POLICY } from './surfacing-policy'
import { awarenessConfig } from '../../services/awareness/config'

export type AwarenessViewDeps = {
  readonly repository: AwarenessRepository
  readonly states: AwarenessStateStore
  readonly opportunities: AwarenessOpportunityStore
  readonly consents: AwarenessConsentStore
  readonly featureEnabled: () => boolean
  readonly loadEvidenceEntries: (userId: string, entryIds: readonly string[]) => Promise<EvidenceEntry[]>
  readonly now: () => Date
}

export type Kept = { readonly surfaced: Surfaced; readonly impression: Models.AwarenessImpression }

const GROUP_ORDER: Readonly<Record<Models.AwarenessImpressionGroup, number>> = { shifting: 0, holding: 1 }


export const defaultAwarenessViewDeps = (
  repository: AwarenessRepository,
  states: AwarenessStateStore,
): AwarenessViewDeps => ({
  repository,
  states,
  opportunities: new PrismaAwarenessOpportunityRepository(),
  consents: new PrismaAwarenessConsentRepository(),
  featureEnabled: awarenessConfig.enabled,
  loadEvidenceEntries: loadEvidenceEntriesFromDb,
  now: () => new Date(),
})

const withEvidence = (draft: ImpressionDraft, entriesById: ReadonlyMap<string, string>): Models.AwarenessImpression | null => {
  const eventDays = new Set<string>()
  const entryIdsSeen = new Set<string>()
  for (const id of draft.evidenceEntryIds) {
    const day = entriesById.get(id)
    if (day === undefined) continue
    entryIdsSeen.add(id)
    eventDays.add(day)
  }
  const uncoveredDays = draft.evidenceDays.filter((day) => !eventDays.has(day))
  const allDays = [...eventDays, ...uncoveredDays]
  const since = allDays.reduce<string | null>((earliest, day) => (earliest === null || day < earliest ? day : earliest), null)
  if (since === null) return null
  const { evidenceEntryIds: _ids, evidenceDays: _days, ...rest } = draft
  return { ...rest, evidence: { count: entryIdsSeen.size + uncoveredDays.length, since } }
}

const keepWithEvidence = (
  surfaced: readonly Surfaced[],
  entriesById: ReadonlyMap<string, string>,
): Kept[] =>
  surfaced.flatMap((item) => {
    const draft = toImpression(item)
    const impression = draft === null ? null : withEvidence(draft, entriesById)
    return impression === null ? [] : [{ surfaced: item, impression }]
  })

const groupFirst = (kept: readonly Kept[]): Models.AwarenessImpression[] =>
  kept
    .map((item, index) => ({ item, index }))
    .sort(
      (a, b) =>
        GROUP_ORDER[a.item.impression.group] - GROUP_ORDER[b.item.impression.group] || a.index - b.index,
    )
    .map(({ item }) => item.impression)

export const isAwarenessActiveFor = async (
  deps: Pick<AwarenessViewDeps, 'consents' | 'featureEnabled' | 'now'>,
  userId: string,
): Promise<boolean> => deps.featureEnabled() && (await deps.consents.isEffective(userId, deps.now()))

export const emptyAwarenessView = async (
  deps: Pick<AwarenessViewDeps, 'consents' | 'featureEnabled' | 'now'>,
  userId: string,
): Promise<Models.AwarenessView> => {
  const snapshot = await deps.consents.read(userId)
  return {
    impressions: [],
    setAside: [],
    echoes: null,
    enabled: false,
    consent: snapshot?.consent.standing ?? 'never-chosen',
    offerable: deps.featureEnabled() && snapshot !== null && isAwarenessOfferable(snapshot, deps.now()),
  }
}

export const loadSurfacedImpressions = async (
  deps: Pick<AwarenessViewDeps, 'loadEvidenceEntries' | 'now'> & {
    readonly repository: Pick<AwarenessRepository, 'loadHypotheses' | 'loadClaims'>
  },
  userId: string,
): Promise<{ keptShown: Kept[]; keptSetAside: Kept[] }> => {
  const [stored, claims] = await Promise.all([deps.repository.loadHypotheses(userId), deps.repository.loadClaims(userId)])
  const { shown, setAside } = selectSurfaced({
    hypotheses: stored.map((hypothesis) => applyClaims(hypothesis, claims)),
    asOf: deps.now().toISOString(),
    policy: AWARENESS_SURFACING_POLICY,
  })

  const entryIds = new Set<string>()
  for (const item of [...shown, ...setAside]) {
    const draft = toImpression(item)
    if (draft !== null) for (const id of draft.evidenceEntryIds) entryIds.add(id)
  }
  const entries = await deps.loadEvidenceEntries(userId, [...entryIds])
  const entriesById = new Map(entries.map((entry) => [entry.id, entry.day]))

  return { keptShown: keepWithEvidence(shown, entriesById), keptSetAside: keepWithEvidence(setAside, entriesById) }
}

export const inViewOrder = (kept: readonly Kept[]): Models.AwarenessImpression[] => groupFirst(kept)

export const buildAwarenessView = async (
  deps: AwarenessViewDeps,
  userId: string,
  localDay: string,
): Promise<Models.AwarenessView> => {
  if (!(await isAwarenessActiveFor(deps, userId))) return emptyAwarenessView(deps, userId)
  const [{ keptShown, keptSetAside }, state] = await Promise.all([
    loadSurfacedImpressions(deps, userId),
    deps.states.load(userId),
  ])

  return {
    impressions: groupFirst(keptShown),
    setAside: keptSetAside.map((item) => item.impression),
    echoes: await resolveEchoes(deps, userId, localDay, state, keptShown),
    enabled: true,
    consent: 'granted',
    offerable: true,
  }
}

const restingEchoesKeys = async (deps: AwarenessViewDeps, userId: string, localDay: string): Promise<ReadonlySet<string>> => {
  const sinceDay = epochDayToDayKey(dayKeyToEpochDay(localDay) - AWARENESS_LOOKBACK_DAYS)
  const history = await deps.opportunities.loadShows(userId, 'echoes_card', sinceDay)
  return selectResting({ history, asOfDay: localDay, policy: CADENCE_POLICY, type: 'echoes_card' })
}

const recordEchoesShown = (deps: AwarenessViewDeps, userId: string, key: string, localDay: string): Promise<void> =>
  deps.opportunities.recordShown(userId, { type: 'echoes_card', key, localDay })

const resolveEchoes = async (
  deps: AwarenessViewDeps,
  userId: string,
  localDay: string,
  state: Awaited<ReturnType<AwarenessStateStore['load']>>,
  keptShown: readonly Kept[],
): Promise<{ key: string } | null> => {
  const candidates = keptShown.map((item) => item.surfaced)
  if (state !== null && state.echoesDay === localDay) {
    if (state.echoesKey !== null) {
      await recordEchoesShown(deps, userId, state.echoesKey, localDay)
      return { key: state.echoesKey }
    }
    const laterPick = pickDaily({
      candidates,
      previousKey: state.previousEchoesKey,
      resting: await restingEchoesKeys(deps, userId, localDay),
    })
    if (laterPick === null) return null
    await deps.states.save(userId, { echoesDay: localDay, echoesKey: laterPick })
    await recordEchoesShown(deps, userId, laterPick, localDay)
    return { key: laterPick }
  }
  const previousKey = state?.echoesKey ?? null
  const pick = pickDaily({ candidates, previousKey, resting: await restingEchoesKeys(deps, userId, localDay) })
  await deps.states.save(userId, { previousEchoesKey: previousKey, echoesDay: localDay, echoesKey: pick })
  if (pick === null) return null
  await recordEchoesShown(deps, userId, pick, localDay)
  return { key: pick }
}
