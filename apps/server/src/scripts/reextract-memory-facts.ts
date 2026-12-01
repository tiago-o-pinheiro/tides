import type { FastifyBaseLogger } from 'fastify'
import { prisma } from '../services/db/prisma'
import { isAiConfigured } from '../services/ai/ai-client'
import { aiSettings } from '../services/ai/config'
import { SURFACE_EFFORT } from '../services/ai/effort'
import { entryLabelsConfig, entryLabelsReaches } from '../services/day-page/entry-labels-config'
import { ENTRY_LABELS_EXTRACTION_VERSION, loadKnownNames } from '../modules/day-page/use-cases/label-aware-fact'
import { LabelMentionRepository } from '../modules/day-page/repositories/label-mention.repository'
import { UserMemoryFactRepository } from '../modules/insights/repositories/user-memory-fact.repository'
import { recordEntryLabels } from '../modules/day-page/use-cases/record-entry-labels'
import type { AiMemoryBlock } from '../services/ai/parse-ai-json'
import { getMemoryExtraction } from '../services/ai/get-memory-extraction'
import {
  formatSummary,
  parseReextractArgs,
  activeSince,
  activeUserIds,
  windowStart,
  type FactFields,
  type ReextractCandidate,
} from './reextract-memory-facts-logic'
import { reextractMemoryFacts, type ExtractionUsage, type ReextractRow } from './reextract-memory-facts-runner'

const dbLabel = (): string => {
  const raw = process.env.DATABASE_URL
  if (!raw) return '(DATABASE_URL not set)'
  try {
    const url = new URL(raw)
    const database = url.pathname.replace(/^\//, '') || '(none)'
    return `${url.host}/${database}`
  } catch {
    return '(unparseable DATABASE_URL)'
  }
}

const loadActiveUserIds = async (now: Date): Promise<string[]> => {
  const recent = await prisma.moodEntry.findMany({
    where: { capturedAt: { gte: activeSince(now) }, reflection: { not: '' } },
    select: { userId: true, capturedAt: true, reflection: true },
  })
  return [...activeUserIds(recent, now)]
}

const loadRows = async (since: Date, userIds: readonly string[]): Promise<ReextractRow[]> => {
  const facts = await prisma.userMemoryFact.findMany({
    where: {
      userId: { in: [...userIds] },
      moodEntry: { capturedAt: { gte: since }, safetyFlag: false, reflection: { not: '' } },
    },
    orderBy: { moodEntry: { capturedAt: 'desc' } },
    select: {
      id: true,
      userId: true,
      moodEntryId: true,
      keywords: true,
      moodSignal: true,
      themes: true,
      openThread: true,
      lens: true,
      user: { select: { language: true, aiReflectionsEnabled: true, email: true } },
      moodEntry: { select: { descriptor: true, intensity: true, reflection: true, safetyFlag: true, capturedAt: true } },
    },
  })
  return facts.map((fact) => ({
    id: fact.id,
    userId: fact.userId,
    moodEntryId: fact.moodEntryId,
    capturedAt: fact.moodEntry.capturedAt,
    keywords: fact.keywords,
    moodSignal: fact.moodSignal,
    themes: fact.themes,
    openThread: fact.openThread,
    lens: fact.lens,
    userLanguage: fact.user.language,
    userEmail: fact.user.email,
    aiReflectionsEnabled: fact.user.aiReflectionsEnabled,
    descriptor: fact.moodEntry.descriptor,
    intensity: fact.moodEntry.intensity,
    reflection: fact.moodEntry.reflection,
    safetyFlag: fact.moodEntry.safetyFlag,
  }))
}

const usageLogger = (onUsage: (usage: ExtractionUsage) => void): FastifyBaseLogger =>
  ({
    info: (entry: Record<string, unknown>) => {
      if (entry['event'] !== 'ai_cogs') return
      onUsage({
        promptTokens: typeof entry['promptTokens'] === 'number' ? entry['promptTokens'] : 0,
        completionTokens: typeof entry['completionTokens'] === 'number' ? entry['completionTokens'] : 0,
      })
    },
    warn: () => undefined,
  }) as unknown as FastifyBaseLogger

const recheck = async (row: ReextractRow): Promise<ReextractCandidate | null> => {
  const entry = await prisma.moodEntry.findUnique({
    where: { id: row.moodEntryId },
    select: { safetyFlag: true, user: { select: { aiReflectionsEnabled: true } } },
  })
  return entry ? { safetyFlag: entry.safetyFlag, aiReflectionsEnabled: entry.user.aiReflectionsEnabled } : null
}

const writeFact = (_id: string, fields: FactFields, moodEntryId: string): Promise<number> =>
  new UserMemoryFactRepository().rewriteWithoutRemovedThemes(moodEntryId, fields)

const previewThemesWithoutRemoved = async (moodEntryId: string, themes: readonly string[]): Promise<string[]> => {
  try {
    const removed = new Set(await new LabelMentionRepository().removedThemeKeys(moodEntryId))
    return themes.filter((theme) => !removed.has(theme))
  } catch {
    return [...themes]
  }
}

const entryLabelsFor = async (row: ReextractRow): Promise<{ knownNames: readonly string[] } | null> =>
  entryLabelsReaches(entryLabelsConfig.mode(), row.userEmail ?? null)
    ? { knownNames: await loadKnownNames(row.userId) }
    : null

const recordLabels = async (row: ReextractRow, block: AiMemoryBlock): Promise<void> => {
  await prisma.userMemoryFact.updateMany({
    where: { moodEntryId: row.moodEntryId },
    data: { extractionVersion: ENTRY_LABELS_EXTRACTION_VERSION },
  })
  await recordEntryLabels({ userId: row.userId, moodEntryId: row.moodEntryId, block })
}

const alreadyCompleted = async (runId: string): Promise<boolean> => {
  const run = await prisma.oneOffRun.findUnique({ where: { id: runId } })
  return run?.completedAt != null
}

const markCompleted = async (runId: string): Promise<void> => {
  const completedAt = new Date()
  await prisma.oneOffRun.upsert({
    where: { id: runId },
    create: { id: runId, completedAt },
    update: { completedAt },
  })
}

const main = async (): Promise<void> => {
  const options = parseReextractArgs(process.argv.slice(2))
  const settings = aiSettings()
  const model = settings.models[SURFACE_EFFORT['memory-reextract']]
  console.log(`Target DB:  ${dbLabel()}`)
  console.log(`Run id:     ${options.runId}`)
  console.log(`Window:     last ${options.windowDays} days, spend cap $${options.maxSpendUsd.toFixed(2)}`)

  if (!isAiConfigured(settings) || model === null) {
    throw new Error('AI is not configured (AI_PROVIDER / its API key / AI_MODEL_STANDARD); nothing would be extracted')
  }
  if (options.apply && !options.force && (await alreadyCompleted(options.runId))) {
    console.log(`Run '${options.runId}' already completed; nothing to do. Pass --force to run it again.`)
    return
  }

  const now = new Date()
  const since = windowStart(now, options.windowDays)
  const activeIds = await loadActiveUserIds(now)
  console.log(`Active:     ${activeIds.length} users wrote in the last 5 days`)
  const summary = await reextractMemoryFacts(
    {
      loadRows: () => loadRows(since, activeIds),
      recheck,
      extract: (input, onUsage) => getMemoryExtraction(input, usageLogger(onUsage), 'memory-reextract'),
      writeFact,
      entryLabelsFor,
      previewThemesWithoutRemoved,
      recordLabels,
    },
    { apply: options.apply, concurrency: options.concurrency, model, maxSpendUsd: options.maxSpendUsd, since },
  )

  if (options.apply && !summary.abortedOnRateLimit && !summary.stoppedOnSpendCap) await markCompleted(options.runId)

  console.log('')
  for (const line of formatSummary(summary, model, options.apply, options.maxSpendUsd)) console.log(line)
  if (summary.abortedOnRateLimit || summary.stoppedOnSpendCap) process.exitCode = 1
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
