import { Prisma } from '@prisma/client'
import { EntityRepository, type TransactionClient } from '../../../core/entity-repository/entity.repository'

export const LabelMentionInclude = {} as const

export type EntryMentionState = { labelId: string; removedAt: Date | null }

export type EntryMentionText = { id: string; mention: string; staleAt: Date | null }

export type MentionSpanRefresh = { id: string; mention: string; span: string }

export type MentionSpanPlan = { refreshed: MentionSpanRefresh[]; staled: string[] }

export type LiveEntryMention = {
  span: string
  label: { id: string; kind: string; key: string; display: string | null }
}

export type LiveEntriesMention = LiveEntryMention & { moodEntryId: string; mention: string }

export type LabelPageMention = {
  id: string
  span: string
  capturedAt: Date
  moodEntry: {
    id: string
    localDayKey: string | null
    moodSlot: number | null
    descriptor: string
    intensity: number
  }
}

export type LabelPageCursor = { capturedAt: Date; id: string }

export type LabelMentionWrite = {
  userId: string
  labelId: string
  moodEntryId: string
  mention: string
  span: string
  capturedAt: Date
}

export class LabelMentionRepository extends EntityRepository<'labelMention', typeof LabelMentionInclude> {
  constructor() {
    super('labelMention', LabelMentionInclude)
  }

  lockEntry = (tx: TransactionClient, moodEntryId: string): Promise<unknown> =>
    tx.$queryRaw`SELECT "id" FROM "MoodEntry" WHERE "id" = ${moodEntryId} FOR UPDATE`

  statesForEntry = async (moodEntryId: string, client?: TransactionClient): Promise<EntryMentionState[]> =>
    (await this.getMany(
      {
        where: { moodEntryId },
        select: { labelId: true, removedAt: true },
      },
      client,
    )) as unknown as EntryMentionState[]

  mentionsForEntry = async (moodEntryId: string): Promise<EntryMentionText[]> =>
    (await this.getMany({
      where: { moodEntryId },
      select: { id: true, mention: true, staleAt: true },
    })) as unknown as EntryMentionText[]

  refreshFromStoredReflection = (
    moodEntryId: string,
    planFor: (reflection: string, mentions: EntryMentionText[]) => MentionSpanPlan,
    staleAt: Date,
  ): Promise<void> =>
    this.transaction(async (tx) => {
      await this.lockEntry(tx, moodEntryId)
      const entry = await tx.moodEntry.findUnique({ where: { id: moodEntryId }, select: { reflection: true } })
      if (!entry) return
      const mentions = await tx.labelMention.findMany({
        where: { moodEntryId },
        select: { id: true, mention: true, staleAt: true },
      })
      const { refreshed, staled } = planFor(entry.reflection, mentions)
      for (const { id, mention, span } of refreshed) {
        await tx.labelMention.update({ where: { id }, data: { mention, span, staleAt: null } })
      }
      for (const id of staled) {
        await tx.labelMention.update({ where: { id }, data: { staleAt } })
      }
    })

  removedThemeKeys = async (moodEntryId: string): Promise<string[]> => {
    const rows = (await this.getMany({
      where: { moodEntryId, removedAt: { not: null }, label: { kind: 'theme' } },
      select: { label: { select: { key: true } } },
    })) as unknown as Array<{ label: { key: string } }>
    return rows.map((row) => row.label.key)
  }

  writeLive = (input: LabelMentionWrite, client?: TransactionClient): Promise<unknown> =>
    this.upsert(
      {
        where: { moodEntryId_labelId: { moodEntryId: input.moodEntryId, labelId: input.labelId } },
        create: input,
        update: { mention: input.mention, span: input.span, capturedAt: input.capturedAt, staleAt: null },
      },
      client,
    )

  liveForEntry = async (moodEntryId: string): Promise<LiveEntryMention[]> =>
    (await this.getMany({
      where: { moodEntryId, removedAt: null, staleAt: null },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      select: { span: true, label: { select: { id: true, kind: true, key: true, display: true } } },
    })) as unknown as LiveEntryMention[]

  liveForEntries = async (userId: string, moodEntryIds: readonly string[]): Promise<LiveEntriesMention[]> =>
    moodEntryIds.length === 0
      ? []
      : ((await this.getMany({
          where: { userId, moodEntryId: { in: [...moodEntryIds] }, removedAt: null, staleAt: null },
          orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
          select: {
            moodEntryId: true,
            mention: true,
            span: true,
            label: { select: { id: true, kind: true, key: true, display: true } },
          },
        })) as unknown as LiveEntriesMention[])

  pageForLabel = async (
    userId: string,
    labelId: string,
    after: LabelPageCursor | null,
    take: number,
  ): Promise<LabelPageMention[]> =>
    (await this.getMany({
      where: {
        userId,
        labelId,
        removedAt: null,
        staleAt: null,
        moodEntry: { safetyFlag: false },
        ...(after === null
          ? {}
          : {
              OR: [
                { capturedAt: { lt: after.capturedAt } },
                { capturedAt: after.capturedAt, id: { gt: after.id } },
              ],
            }),
      },
      orderBy: [{ capturedAt: 'desc' }, { id: 'asc' }],
      take,
      select: {
        id: true,
        span: true,
        capturedAt: true,
        moodEntry: {
          select: { id: true, localDayKey: true, moodSlot: true, descriptor: true, intensity: true },
        },
      },
    })) as unknown as LabelPageMention[]

  setRemoved = (
    userId: string,
    moodEntryId: string,
    labelId: string,
    removed: boolean,
    now: Date,
  ): Promise<boolean> =>
    this.transaction(async (tx) => {
      await this.lockEntry(tx, moodEntryId)
      const mention = await tx.labelMention.findFirst({
        where: { userId, moodEntryId, labelId },
        select: { id: true, removedAt: true, label: { select: { kind: true, key: true } } },
      })
      if (!mention) return false

      await tx.labelMention.update({
        where: { id: mention.id },
        data: { removedAt: removed ? (mention.removedAt ?? now) : null },
      })

      if (mention.label.kind === 'theme') {
        await tx.$queryRaw`SELECT "id" FROM "UserMemoryFact" WHERE "moodEntryId" = ${moodEntryId} FOR UPDATE`
        const fact = await tx.userMemoryFact.findUnique({
          where: { moodEntryId },
          select: { themes: true },
        })
        if (fact) {
          const themes = Array.isArray(fact.themes)
            ? fact.themes.filter((theme): theme is string => typeof theme === 'string')
            : []
          const key = mention.label.key
          const next = removed
            ? themes.filter((theme) => theme !== key)
            : themes.includes(key)
              ? themes
              : [...themes, key]
          await tx.userMemoryFact.update({
            where: { moodEntryId },
            data: { themes: next as unknown as Prisma.InputJsonValue },
          })
        }
      }
      return true
    })
}
