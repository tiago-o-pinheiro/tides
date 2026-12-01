import type { FastifyBaseLogger } from 'fastify'
import { prisma } from '../services/db/prisma'
import { screenSelfHarm } from '../services/ai/moderation-client'
import { isUniqueConstraintError } from '../core/errors/prisma-error'
import { flaggedUpdateFor, qualifiesForScreening } from './backfill-safety-flags-logic'

const RUN_ID = 'backfill-safety-flags'
const BATCH_SIZE = 200
const SCREENING_TIMEOUT_MS = 5000
const DELAY_BETWEEN_CALLS_MS = 250

export type SafetyFlagBackfillSummary = {
  scanned: number
  flagged: number
  skipped: number
}

type RunnerOptions = {
  log?: FastifyBaseLogger
  force?: boolean
}

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms))

const runScreeningLoop = async (
  log?: FastifyBaseLogger,
): Promise<SafetyFlagBackfillSummary> => {
  let scanned = 0
  let flagged = 0
  let skipped = 0

  let lastId: string | undefined

  for (;;) {
    const batch = await prisma.moodEntry.findMany({
      where: {
        safetyFlag: false,
        user: { aiReflectionsEnabled: true },
        ...(lastId ? { id: { gt: lastId } } : {}),
      },
      select: { id: true, reflection: true, safetyFlag: true },
      take: BATCH_SIZE,
      orderBy: { id: 'asc' },
    })
    if (batch.length === 0) break

    for (const row of batch) {
      if (!qualifiesForScreening(row)) {
        skipped += 1
        continue
      }
      scanned += 1
      const isFlagged =
        (await screenSelfHarm(
          row.reflection,
          AbortSignal.timeout(SCREENING_TIMEOUT_MS),
          log,
        )) === true
      const update = flaggedUpdateFor(row, isFlagged)
      if (update) {
        await prisma.moodEntry.update(update)
        flagged += 1
      }
      await sleep(DELAY_BETWEEN_CALLS_MS)
    }

    lastId = batch[batch.length - 1]?.id
    if (batch.length < BATCH_SIZE) break
  }

  return { scanned, flagged, skipped }
}

const logSummary = (
  summary: SafetyFlagBackfillSummary,
  log?: FastifyBaseLogger,
): void => {
  if (log) {
    log.info(summary, '[backfill:safety] one-shot backfill completed')
    return
  }
  console.log('')
  console.log('Summary')
  console.log(`  scanned: ${summary.scanned}`)
  console.log(`  flagged: ${summary.flagged}`)
  console.log(`  skipped (empty reflection): ${summary.skipped}`)
}

const claimRun = async (log?: FastifyBaseLogger): Promise<boolean> => {
  const existing = await prisma.oneOffRun.findUnique({ where: { id: RUN_ID } })
  if (existing?.completedAt) {
    log?.debug(`[backfill:safety] run '${RUN_ID}' already completed; skipping`)
    return false
  }
  if (existing) return true

  try {
    await prisma.oneOffRun.create({ data: { id: RUN_ID } })
    return true
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      log?.debug(`[backfill:safety] run '${RUN_ID}' claimed by another instance; skipping`)
      return false
    }
    throw error
  }
}

export const runSafetyFlagBackfillIfPending = async (
  options: RunnerOptions = {},
): Promise<SafetyFlagBackfillSummary | null> => {
  const { log, force = false } = options

  if (!force) {
    const claimed = await claimRun(log)
    if (!claimed) return null
  }

  const summary = await runScreeningLoop(log)

  const completedAt = new Date()
  await prisma.oneOffRun.upsert({
    where: { id: RUN_ID },
    create: { id: RUN_ID, completedAt },
    update: { completedAt },
  })

  logSummary(summary, log)
  return summary
}
