import type { FastifyBaseLogger } from 'fastify'
import type { SupportedLocale } from '@tides/translations'
import { isUniqueConstraintError } from '../../core/errors/prisma-error'
import { UserRepository } from '../../modules/auth/repositories/user.repository'
import { MoodEntryRepository } from '../../modules/mood-entry/repositories/mood-entry.repository'
import { UserMemoryFactRepository } from '../../modules/insights/repositories/user-memory-fact.repository'
import { effectiveIsPremium, PREMIUM_SELECT } from '../tides-plus/effective-premium'
import { readReflectionLens } from '../ai/reflection-lens'
import { getMemoryExtraction } from '../ai/get-memory-extraction'
import { writtenInFrom } from '../ai/build-extraction-prompt'
import { RateLimitedError } from '../ai/errors'
import { claimIntervalTick, holdIntervalLock, releaseIntervalTick } from '../interval-lock/interval-lock'
import { prisma } from '../db/prisma'
import { entryLabelsConfig, entryLabelsReaches } from '../day-page/entry-labels-config'
import { labelledFactOf, loadKnownNames } from '../../modules/day-page/use-cases/label-aware-fact'
import { recordEntryLabels } from '../../modules/day-page/use-cases/record-entry-labels'

export type MemoryBackfillTrigger = 'trial-start' | 'conversion'

const BACKFILL_INTERVAL_MS = 60_000
const LOCK_TTL_MS = 10 * 60 * 1000
const RUN_CLAIM_TTL_MS = 15 * 60 * 1000
const DEFAULT_MAX_EXTRACTIONS_PER_TICK = 20
const MAX_USERS_PER_TICK = 5
const DELAY_BETWEEN_CALLS_MS = 250
export const MEMORY_BACKFILL_MAX_ENTRIES = 40
const MEMORY_BACKFILL_MIN_REFLECTION_CHARS = 15
export const MEMORY_BACKFILL_WINDOW_DAYS = 60
const LOCK_ID = 'memory-backfill-lock'
const DAY_MS = 24 * 60 * 60 * 1000
const DISABLED_SWEEP_LOG_INTERVAL_MS = 60 * 60 * 1000

// The kill switch for the only paid background loop in the product. An
// explicit, parsed 0 means zero extractions -- the sweep can be stopped in
// production without a code deploy. Anything unparseable (a typo, an empty
// string, "twenty") falls back to the default instead: a fat-fingered env var
// must not silently disable the feature, only a deliberate 0 may.
const maxExtractionsPerTick = (): number => {
  const raw = process.env['MEMORY_BACKFILL_MAX_PER_TICK']
  const parsed = raw ? Number.parseInt(raw, 10) : Number.NaN
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : DEFAULT_MAX_EXTRACTIONS_PER_TICK
}

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms))

// A disabled tick writes nothing anywhere, so with no log line "the sweep is
// deliberately off" and "the sweep is silently broken" are indistinguishable
// in production -- on the only paid background loop in the product, and
// exactly at the moment (an incident) the kill switch exists to be used for.
// Throttled to one line an hour rather than one per process: the tick fires
// every 60s, so an unthrottled line is 1,440 a day saying nothing changed,
// while a line written once at boot cannot answer "is it off right now" from
// a recent log window. warn, not error: an operator turning it off is a
// deliberate act, not a fault -- but not info either, since a held queue is a
// standing degradation that must stay visible if the log level is ever raised
// to quiet noise.
let disabledSweepLoggedAt: number | null = null

const noteSweepDisabled = (log: FastifyBaseLogger): void => {
  const now = Date.now()
  if (disabledSweepLoggedAt !== null && now - disabledSweepLoggedAt < DISABLED_SWEEP_LOG_INTERVAL_MS) return
  disabledSweepLoggedAt = now
  log.warn(
    { event: 'memory_backfill.sweep_disabled', maxPerTick: process.env['MEMORY_BACKFILL_MAX_PER_TICK'] },
    'Memory backfill sweep disabled by MEMORY_BACKFILL_MAX_PER_TICK; queue held, nothing extracted',
  )
}

const userRepository = new UserRepository()
const moodEntryRepository = new MoodEntryRepository()
const userMemoryFactRepository = new UserMemoryFactRepository()

// Fire-and-forget by construction: callers never await this (G6). A second
// enqueue for the same (userId, trigger) — a renewal flood, a doubled
// webhook, two logins racing — collides on the unique index and is silently
// swallowed (G3/G4), which is exactly the idempotency the schema exists for.
// Any OTHER failure is also swallowed (the contract is "never rejects"), but
// it is now logged rather than disappearing silently.
export const enqueueMemoryBackfill = async (
  userId: string,
  trigger: MemoryBackfillTrigger,
  log?: FastifyBaseLogger | undefined,
): Promise<void> => {
  try {
    await prisma.memoryBackfillRun.create({ data: { userId, trigger } })
  } catch (error) {
    if (isUniqueConstraintError(error)) return
    log?.warn(
      { event: 'memory_backfill.enqueue_failed', userId, trigger, err: error },
      'Memory backfill enqueue failed',
    )
  }
}

type ClaimableRun = { id: string; userId: string; trigger: string; entriesSeen: number }

const claimRunsForTick = async (log: FastifyBaseLogger): Promise<ClaimableRun[]> => {
  const staleCutoff = new Date(Date.now() - RUN_CLAIM_TTL_MS)
  const claimable = await prisma.memoryBackfillRun.findMany({
    where: {
      completedAt: null,
      OR: [{ claimedAt: null }, { claimedAt: { lt: staleCutoff } }],
    },
    orderBy: { startedAt: 'asc' },
    take: MAX_USERS_PER_TICK,
    select: { id: true, userId: true, trigger: true, entriesSeen: true },
  })
  if (claimable.length === 0) return []

  try {
    await prisma.memoryBackfillRun.updateMany({
      where: { id: { in: claimable.map((run) => run.id) } },
      data: { claimedAt: new Date() },
    })
  } catch (error) {
    log.error({ event: 'memory_backfill.claim_failed', err: error }, 'Memory backfill claim failed')
    return []
  }
  return claimable
}

const releaseRuns = (ids: readonly string[]): Promise<unknown> =>
  ids.length === 0
    ? Promise.resolve()
    : prisma.memoryBackfillRun.updateMany({
        where: { id: { in: [...ids] } },
        data: { claimedAt: null },
      })

// A run that could not finish its whole candidate list this tick is
// released immediately (claimedAt reset to null) rather than left to age out
// over RUN_CLAIM_TTL_MS — that keeps a single large backlog progressing every
// tick instead of stalling for fifteen minutes at a time. The TTL exists
// purely for crash recovery: a run whose process died mid-tick still leaves
// claimedAt set, and a later tick (this process or another) reclaims it once
// it goes stale.
const releaseRun = (id: string): Promise<unknown> => releaseRuns([id])

// claimedAt is cleared alongside completedAt so the column means one thing
// only -- "a live tick is holding this run right now". Correctness never
// depended on it (the claim query filters completedAt: null first), but a
// finished row left holding a claim is unreadable to a human auditing the
// table mid-incident, and the clear rides in the same updateMany for free.
const completeRun = (id: string): Promise<unknown> =>
  prisma.memoryBackfillRun.updateMany({ where: { id }, data: { completedAt: new Date(), claimedAt: null } })

const recordProgress = (id: string, entriesSeenDelta: number, factsWrittenDelta: number): Promise<unknown> =>
  prisma.memoryBackfillRun.update({
    where: { id },
    data: {
      entriesSeen: { increment: entriesSeenDelta },
      factsWritten: { increment: factsWrittenDelta },
    },
  })

type EligibleUser = {
  id: string
  reflectionLens: string
  writtenIn: SupportedLocale | null
  entryLabels: boolean
}

// Re-checks eligibility at execution, independent of whatever was true at
// enqueue time (§1 shared decisions: premium by construction, twice).
const loadEligibleUser = async (userId: string): Promise<EligibleUser | null> => {
  const user = await userRepository.getUnique({
    where: { id: userId },
    select: { id: true, email: true, reflectionLens: true, language: true, aiReflectionsEnabled: true, ...PREMIUM_SELECT },
  })
  if (!user) return null
  if (!effectiveIsPremium(user)) return null
  if (user.aiReflectionsEnabled === false) return null
  return {
    id: user.id,
    reflectionLens: user.reflectionLens,
    writtenIn: writtenInFrom(user.language),
    entryLabels: entryLabelsReaches(entryLabelsConfig.mode(), user.email),
  }
}

type CandidateEntry = {
  id: string
  descriptor: string
  intensity: number
  reflection: string
}

const loadCandidateEntries = (userId: string, now: Date, take: number): Promise<CandidateEntry[]> =>
  moodEntryRepository.getMany({
    where: {
      userId,
      safetyFlag: false,
      capturedAt: { gte: new Date(now.getTime() - MEMORY_BACKFILL_WINDOW_DAYS * DAY_MS) },
      memoryFact: { is: null },
      // B4-bis (consent): loadEligibleUser only knows the toggle's value NOW.
      // An entry written while aiReflectionsEnabled was off never reached
      // OpenAI, and privacy.md §6.4 -- a published document, served live by
      // apps/web -- promises the user that "from that point nothing you write
      // is sent to OpenAI". Without this predicate, toggling back on and
      // converting would batch-ship exactly the reflections the user withheld.
      // The discriminator: a daily InsightItem bound to the entry. Only
      // DispatchInsightUseCase writes InsightItem rows with a non-null
      // moodEntryId, and create-mood-entry returns before dispatching when the
      // toggle is off -- so the row exists if and only if the reflection was
      // sent. Absence is read conservatively as withheld: a missed entry costs
      // one absent card, a wrong send is a legal problem.
      //
      // `userId` is redundant for correctness (a daily InsightItem always
      // belongs to the owner of the MoodEntry it is bound to) but not for the
      // query plan: without it Postgres compiles the relation filter into an
      // unscoped `IN (SELECT "moodEntryId" FROM "InsightItem" WHERE cadence =
      // 'daily')` and, once the table is large, drives the whole query off a
      // full walk of InsightItem across every user. Scoped, it uses
      // (userId, cadence) and stays proportional to one archive.
      insightItems: { some: { cadence: 'daily', userId } },
    },
    orderBy: { capturedAt: 'desc' },
    take,
    select: { id: true, descriptor: true, intensity: true, reflection: true },
  }) as unknown as Promise<CandidateEntry[]>

export type MemoryBackfillTickSummary = {
  runsCompleted: number
  entriesSeen: number
  factsWritten: number
  aborted: boolean
}

type ProcessRunResult = {
  entriesSeen: number
  factsWritten: number
  completed: boolean
  aborted: boolean
}

const processRun = async (
  run: ClaimableRun,
  budget: { remaining: number },
  log: FastifyBaseLogger,
): Promise<ProcessRunResult> => {
  const user = await loadEligibleUser(run.userId)
  if (user === null) {
    await completeRun(run.id)
    return { entriesSeen: 0, factsWritten: 0, completed: true, aborted: false }
  }

  // V2/V3: MEMORY_BACKFILL_MAX_ENTRIES is the per-RUN ceiling across the
  // run's whole lifetime (however many ticks it takes), not a per-tick page
  // size. The fetch is capped at whatever is smaller of the two budgets, so
  // a single tick can never attempt more than either allows.
  const remainingEntries = MEMORY_BACKFILL_MAX_ENTRIES - run.entriesSeen
  if (remainingEntries <= 0) {
    await completeRun(run.id)
    return { entriesSeen: 0, factsWritten: 0, completed: true, aborted: false }
  }

  const take = Math.min(budget.remaining, remainingEntries)
  const candidates = take > 0 ? await loadCandidateEntries(run.userId, new Date(), take) : []

  let entriesSeen = 0
  let factsWritten = 0
  let aborted = false

  for (const entry of candidates) {
    if (budget.remaining <= 0) break

    entriesSeen += 1

    // B6/R-H: a thin or empty reflection never reaches the AI call, but it
    // still counts as seen — that is what keeps the candidate window
    // shrinking tick over tick even for entries that will never earn a fact.
    if (entry.reflection.trim().length < MEMORY_BACKFILL_MIN_REFLECTION_CHARS) continue

    budget.remaining -= 1
    try {
      const knownNames = user.entryLabels ? await loadKnownNames(user.id, log) : []
      const memory = await getMemoryExtraction(
        {
          descriptor: entry.descriptor,
          intensity: entry.intensity,
          reflection: entry.reflection,
          writtenIn: user.writtenIn,
          ...(user.entryLabels ? { entryLabels: { knownNames } } : {}),
        },
        log,
      )
      // V2/V3: a failed or unparseable extraction (null) writes no fact, so
      // the entry stays a candidate and may be re-attempted on a later tick —
      // but entriesSeen was already counted above regardless of outcome, so
      // a persistently-failing entry still converges the run to its
      // entriesSeen ceiling instead of being retried forever.
      if (memory !== null) {
        const fact = {
          userId: user.id,
          moodEntryId: entry.id,
          keywords: memory.keywords,
          moodSignal: memory.moodSignal,
          themes: memory.themes,
          openThread: memory.openThread,
          lens: readReflectionLens(user.reflectionLens),
        }
        await userMemoryFactRepository.recordWithoutRemovedThemes(user.entryLabels ? labelledFactOf(fact) : fact)
        factsWritten += 1
        if (user.entryLabels) await recordEntryLabels({ userId: user.id, moodEntryId: entry.id, block: memory, log })
      }
    } catch (error) {
      if (error instanceof RateLimitedError) {
        log.warn('[memory-backfill] rate limited (429); aborting this tick')
        aborted = true
        break
      }
      log.warn({ event: 'memory_backfill.extraction_failed', moodEntryId: entry.id, err: error }, '[memory-backfill] extraction failed')
    }

    await holdIntervalLock(LOCK_ID)
    await sleep(DELAY_BETWEEN_CALLS_MS)
  }

  await recordProgress(run.id, entriesSeen, factsWritten)

  const reachedCeiling = run.entriesSeen + entriesSeen >= MEMORY_BACKFILL_MAX_ENTRIES
  const candidatesDrained = candidates.length < take
  const completed = !aborted && (reachedCeiling || candidatesDrained)

  if (completed) await completeRun(run.id)
  else await releaseRun(run.id)

  return { entriesSeen, factsWritten, completed, aborted }
}

export const runMemoryBackfillTick = async (
  log: FastifyBaseLogger,
): Promise<MemoryBackfillTickSummary | null> => {
  const tickBudget = maxExtractionsPerTick()
  // Disabled: short-circuit BEFORE the interval lock is claimed, so a disabled
  // tick claims no lock, claims no runs, completes no runs and writes nothing.
  // The queue simply sits, intact, until the switch is turned back on.
  if (tickBudget <= 0) {
    noteSweepDisabled(log)
    return null
  }
  // Re-arm the throttle while enabled, so an off -> on -> off cycle inside one
  // interval still leaves evidence of the second flip.
  disabledSweepLoggedAt = null

  if (!(await claimIntervalTick(log, LOCK_ID, LOCK_TTL_MS))) return null

  try {
    const summary: MemoryBackfillTickSummary = {
      runsCompleted: 0,
      entriesSeen: 0,
      factsWritten: 0,
      aborted: false,
    }
    const budget = { remaining: tickBudget }

    const runs = await claimRunsForTick(log)

    let processedCount = 0
    for (const run of runs) {
      if (budget.remaining <= 0) break
      processedCount += 1

      // Concern (b): one run's unexpected failure (e.g. P2025 from a
      // mid-tick account deletion) must not kill the whole tick or strand
      // the lock -- log it, release the claim so it can be retried or
      // silently no-op if the row is gone (cascade-deleted with the user),
      // and move on to the next run.
      try {
        const result = await processRun(run, budget, log)
        summary.entriesSeen += result.entriesSeen
        summary.factsWritten += result.factsWritten
        if (result.completed) summary.runsCompleted += 1
        if (result.aborted) {
          summary.aborted = true
          break
        }
      } catch (error) {
        log.error(
          { event: 'memory_backfill.run_errored', runId: run.id, err: error },
          'Memory backfill run errored; skipping',
        )
        await releaseRun(run.id).catch(() => {})
      }
    }

    // Concern (a): runs claimed up front but never reached this tick (budget
    // ran out, or the tick aborted) would otherwise strand for up to
    // RUN_CLAIM_TTL_MS. Release them so the next tick can pick them up.
    await releaseRuns(runs.slice(processedCount).map((run) => run.id))

    log.info({ event: 'memory_backfill.tick_completed', ...summary }, 'Memory backfill tick completed')
    return summary
  } finally {
    // V1: without an explicit release, the lock's startedAt keeps getting
    // refreshed by holdIntervalLock while a tick runs, so the NEXT tick
    // (60s later, well inside the 10min TTL) would find it still "fresh"
    // and no-op. Release makes every tick able to claim immediately.
    await releaseIntervalTick(LOCK_ID)
  }
}

export const startMemoryBackfill = (log: FastifyBaseLogger): NodeJS.Timeout => {
  const tick = (): void => {
    void runMemoryBackfillTick(log).catch((error) => {
      log.error({ event: 'memory_backfill.tick_failed', err: error }, 'Memory backfill tick failed')
    })
  }

  tick()
  const interval = setInterval(tick, BACKFILL_INTERVAL_MS)
  interval.unref()
  return interval
}
