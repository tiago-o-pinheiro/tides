import type { UserLabel } from '@prisma/client'
import {
  EntityRepository,
  type TransactionClient,
} from '../../../core/entity-repository/entity.repository'

export const UserLabelInclude = {} as const

export const KNOWN_NAMES_MAX = 40
const RECENT_LIVE_MENTIONS_PER_LABEL = 3

export type RecentLiveLabel = Pick<UserLabel, 'id' | 'kind' | 'key' | 'display'> & {
  mentions: Array<{
    mention: string
    span: string
    moodEntry: { reflection: string; memoryFact: { themes: unknown } | null }
  }>
}

export class UserLabelRepository extends EntityRepository<'userLabel', typeof UserLabelInclude> {
  constructor() {
    super('userLabel', UserLabelInclude)
  }

  findByKeys = (
    userId: string,
    kind: string,
    keys: readonly string[],
    client?: TransactionClient,
  ): Promise<UserLabel[]> =>
    this.getMany({ where: { userId, kind, key: { in: [...keys] } } }, client)

  findOrCreate = (
    userId: string,
    kind: string,
    key: string,
    display: string | null,
    seenAt: Date,
    client?: TransactionClient,
  ): Promise<UserLabel> =>
    this.upsert(
      {
        where: { userId_kind_key: { userId, kind, key } },
        create: { userId, kind, key, display, lastSeenAt: seenAt },
        update: {},
      },
      client,
    )

  touch = (id: string, seenAt: Date, client?: TransactionClient): Promise<unknown> =>
    this.updateMany(
      { where: { id, lastSeenAt: { lt: seenAt } }, data: { lastSeenAt: seenAt } },
      client,
    )

  recentLive = async (
    userId: string,
    excludeIds: readonly string[],
    excludeMoodEntryId: string,
    take: number,
  ): Promise<RecentLiveLabel[]> =>
    (await this.getMany({
      where: {
        userId,
        id: { notIn: [...excludeIds] },
        mentions: {
          some: { removedAt: null, staleAt: null, moodEntryId: { not: excludeMoodEntryId }, moodEntry: { safetyFlag: false } },
        },
      },
      orderBy: [{ lastSeenAt: 'desc' }, { id: 'asc' }],
      take,
      select: {
        id: true,
        kind: true,
        key: true,
        display: true,
        mentions: {
          where: { removedAt: null, staleAt: null, moodEntryId: { not: excludeMoodEntryId }, moodEntry: { safetyFlag: false } },
          orderBy: { capturedAt: 'desc' },
          take: RECENT_LIVE_MENTIONS_PER_LABEL,
          select: {
            mention: true,
            span: true,
            moodEntry: { select: { reflection: true, memoryFact: { select: { themes: true } } } },
          },
        },
      },
    })) as unknown as RecentLiveLabel[]

  knownNames = async (userId: string): Promise<string[]> => {
    const rows = await this.getMany({
      where: {
        userId,
        kind: { in: ['person', 'place'] },
        display: { not: null },
        OR: [
          {
            mentions: {
              some: { removedAt: null, staleAt: null, moodEntry: { safetyFlag: false } },
            },
          },
          {
            dreamMentions: {
              some: {
                removedAt: null,
                staleAt: null,
                dreamEntry: { OR: [{ safetyFlag: false }, { safetyFlag: null }] },
              },
            },
          },
        ],
      },
      orderBy: { lastSeenAt: 'desc' },
      take: KNOWN_NAMES_MAX,
      select: { display: true },
    })
    return (rows as unknown as Array<{ display: string | null }>).flatMap((row) =>
      row.display === null ? [] : [row.display],
    )
  }
}
