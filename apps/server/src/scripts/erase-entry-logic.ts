import type { Prisma } from '@prisma/client'
import { normalizeLocale } from '@tides/translations'
import {
  composeReadingBody,
  readStoredReading,
  withoutEcho,
} from '../services/ai/reading/compose-reading-body'

export type EraseEntryOptions = {
  entryId: string
  userId: string
  apply: boolean
}

export class EraseEntryArgsError extends Error {}
export class EraseEntryRefusedError extends Error {}

const valueFlag = (argv: readonly string[], name: string): string | null => {
  const arg = argv.find((candidate) => candidate.startsWith(`${name}=`))
  const value = arg ? arg.slice(name.length + 1).trim() : ''
  return value.length > 0 ? value : null
}

export const parseEraseEntryArgs = (argv: readonly string[]): EraseEntryOptions => {
  const entryId = valueFlag(argv, '--entry')
  const userId = valueFlag(argv, '--user')
  if (entryId === null || userId === null) {
    throw new EraseEntryArgsError('Usage: erase-entry --entry=<id> --user=<id> [--apply]')
  }
  return { entryId, userId, apply: argv.includes('--apply') }
}

export type EchoRow = { id: string; locale: string; readingJson: unknown }

export type EchoScrub = { id: string; readingJson: Prisma.InputJsonValue; body: string }

export const scrubEcho = (row: EchoRow): EchoScrub => {
  const reading = readStoredReading(row.readingJson)
  if (reading === null) {
    throw new EraseEntryRefusedError('A reading that quotes this entry could not be read; nothing was changed')
  }
  const unquoted = withoutEcho(reading)
  return {
    id: row.id,
    readingJson: unquoted as unknown as Prisma.InputJsonValue,
    body: composeReadingBody(unquoted, normalizeLocale(row.locale)),
  }
}

export type EraseCounts = {
  entry: number
  entryReplies: number
  threadChoices: number
  labelMentions: number
  memoryFacts: number
  insightItems: number
  weatherSnapshots: number
  orphanLabels: number
  echoesScrubbed: number
  resumedLinksCleared: number
  awarenessEvidence: number
}

export type EraseStore = {
  readOwner: (entryId: string, lock: boolean) => Promise<string | null>
  countDependents: (entryId: string) => Promise<
    Pick<EraseCounts, 'entryReplies' | 'threadChoices' | 'labelMentions' | 'memoryFacts' | 'insightItems' | 'weatherSnapshots'>
  >
  countOrphanLabels: (userId: string, entryId: string) => Promise<number>
  echoRows: (userId: string, entryId: string) => Promise<EchoRow[]>
  countResumedLinks: (userId: string, entryId: string) => Promise<number>
  countAwarenessEvidence: (userId: string, entryId: string) => Promise<number>
  updateReading: (scrub: EchoScrub) => Promise<void>
  clearResumedLinks: (userId: string, entryId: string) => Promise<void>
  deleteAwarenessEvidence: (userId: string, entryId: string) => Promise<void>
  deleteEntry: (entryId: string) => Promise<void>
  deleteOrphanLabels: (userId: string) => Promise<void>
}

export type EraseOutcome = { applied: boolean; counts: EraseCounts }

export const eraseEntryInStore = async (store: EraseStore, options: EraseEntryOptions): Promise<EraseOutcome> => {
  const owner = await store.readOwner(options.entryId, options.apply)
  if (owner !== options.userId) {
    throw new EraseEntryRefusedError('No such entry for that user; nothing was changed')
  }

  const dependents = await store.countDependents(options.entryId)
  const echoes = await store.echoRows(options.userId, options.entryId)
  const scrubs = echoes.map(scrubEcho)
  const counts: EraseCounts = {
    entry: 1,
    ...dependents,
    orphanLabels: await store.countOrphanLabels(options.userId, options.entryId),
    echoesScrubbed: scrubs.length,
    resumedLinksCleared: await store.countResumedLinks(options.userId, options.entryId),
    awarenessEvidence: await store.countAwarenessEvidence(options.userId, options.entryId),
  }
  if (!options.apply) return { applied: false, counts }

  for (const scrub of scrubs) await store.updateReading(scrub)
  await store.clearResumedLinks(options.userId, options.entryId)
  await store.deleteAwarenessEvidence(options.userId, options.entryId)
  await store.deleteEntry(options.entryId)
  await store.deleteOrphanLabels(options.userId)
  return { applied: true, counts }
}

export const formatEraseReport = (outcome: EraseOutcome): string[] => {
  const { counts } = outcome
  return [
    outcome.applied ? 'APPLIED' : 'DRY RUN (nothing changed; pass --apply to erase)',
    `  mood entry:                 ${counts.entry}`,
    `  entry replies:              ${counts.entryReplies}`,
    `  thread choices:             ${counts.threadChoices}`,
    `  label mentions:             ${counts.labelMentions}`,
    `  memory facts:               ${counts.memoryFacts}`,
    `  insight items (its own):    ${counts.insightItems}`,
    `  weather snapshots:          ${counts.weatherSnapshots}`,
    `  labels left with no mention: ${counts.orphanLabels}`,
    `  readings with its echo:     ${counts.echoesScrubbed}`,
    `  resumed-thread links:       ${counts.resumedLinksCleared}`,
    `  awareness evidence links:   ${counts.awarenessEvidence}`,
  ]
}
