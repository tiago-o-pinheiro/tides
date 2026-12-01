import { Prisma } from '@prisma/client'
import type { UserMemoryFact } from '@prisma/client'
import { EntityRepository } from '../../../core/entity-repository/entity.repository'
import type { ReflectionLens } from '../../../services/ai/reflection-lens'

export const UserMemoryFactInclude = {} as const

export type UserMemoryFactWithCapturedAt = UserMemoryFact & {
  moodEntry: { capturedAt: Date }
}

export type RecordMemoryFactInput = {
  userId: string
  moodEntryId: string
  keywords: string[]
  moodSignal: string | null
  themes: string[]
  openThread: { label: string; feeling: string } | null
  // Required, not optional: an optional field would let a future caller
  // silently drop it. 'gestalt' is stored as 'gestalt', never null — after
  // Phase 3, null means exactly one thing: a Phase 2 row. A regenerate
  // upserts the lens active *now*, because a regenerate is itself an
  // extraction (F1) — keeping the old lens would label new content with
  // stale provenance.
  lens: ReflectionLens
  extractionVersion?: string
  sourceTextHash?: string
}

export type RewriteMemoryFactFields = {
  keywords: readonly string[]
  moodSignal: string | null
  themes: readonly string[]
  openThread: unknown
}

const versionOf = (input: RecordMemoryFactInput): { extractionVersion?: string } =>
  input.extractionVersion === undefined ? {} : { extractionVersion: input.extractionVersion }

const factFieldsOf = (input: RecordMemoryFactInput) => ({
  keywords: input.keywords as unknown as Prisma.InputJsonValue,
  moodSignal: input.moodSignal,
  themes: input.themes as unknown as Prisma.InputJsonValue,
  openThread:
    input.openThread !== null ? (input.openThread as unknown as Prisma.InputJsonValue) : Prisma.DbNull,
  lens: input.lens,
  ...versionOf(input),
  sourceTextHash: input.sourceTextHash ?? null,
})

const lockEntry = (tx: Prisma.TransactionClient, moodEntryId: string): Promise<unknown> =>
  tx.$queryRaw`SELECT "id" FROM "MoodEntry" WHERE "id" = ${moodEntryId} FOR UPDATE`

const removedThemeKeysIn = async (tx: Prisma.TransactionClient, moodEntryId: string): Promise<Set<string>> => {
  const rows = await tx.labelMention.findMany({
    where: { moodEntryId, removedAt: { not: null }, label: { kind: 'theme' } },
    select: { label: { select: { key: true } } },
  })
  return new Set(rows.map((row) => row.label.key))
}

export class UserMemoryFactRepository extends EntityRepository<
  'userMemoryFact',
  typeof UserMemoryFactInclude
> {
  constructor() {
    super('userMemoryFact', UserMemoryFactInclude)
  }

  recentForUser = (
    userId: string,
    since: Date,
    take: number,
  ): Promise<UserMemoryFactWithCapturedAt[]> =>
    this.getMany({
      where: { userId, createdAt: { gte: since } },
      orderBy: { createdAt: 'desc' },
      take,
      include: { moodEntry: { select: { capturedAt: true } } },
    }) as unknown as Promise<UserMemoryFactWithCapturedAt[]>

  recordWithoutRemovedThemes = (input: RecordMemoryFactInput): Promise<RecordMemoryFactInput> =>
    this.transaction(async (tx) => {
      await lockEntry(tx, input.moodEntryId)
      const removed = await removedThemeKeysIn(tx, input.moodEntryId)
      const kept = { ...input, themes: input.themes.filter((theme) => !removed.has(theme)) }
      await tx.userMemoryFact.upsert({
        where: { moodEntryId: kept.moodEntryId },
        create: { userId: kept.userId, moodEntryId: kept.moodEntryId, ...factFieldsOf(kept) },
        update: factFieldsOf(kept),
      })
      return kept
    })

  rewriteWithoutRemovedThemes = (moodEntryId: string, fields: RewriteMemoryFactFields): Promise<number> =>
    this.transaction(async (tx) => {
      await lockEntry(tx, moodEntryId)
      const removed = await removedThemeKeysIn(tx, moodEntryId)
      const { count } = await tx.userMemoryFact.updateMany({
        where: { moodEntryId },
        data: {
          keywords: fields.keywords as unknown as Prisma.InputJsonValue,
          moodSignal: fields.moodSignal,
          themes: fields.themes.filter((theme) => !removed.has(theme)) as unknown as Prisma.InputJsonValue,
          openThread:
            fields.openThread === null ? Prisma.DbNull : (fields.openThread as unknown as Prisma.InputJsonValue),
        },
      })
      return count
    })
}
