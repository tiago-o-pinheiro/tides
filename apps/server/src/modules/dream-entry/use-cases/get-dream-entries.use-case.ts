import { dreamLabels } from './_dream-labels'
import { decodeDreamCursor } from './_dream-cursor'
import { Value } from '@sinclair/typebox/value'
import { DreamEntryRepository } from '../repositories/dream-entry.repository'
import { DreamEntry, GetDreamEntriesQuery } from '../schemas/dream-entry.schema'
import { encodeDreamEntry } from './_encode-dream-entry'

export const MAX_DREAMS_PER_REQUEST = 1000

export class GetDreamEntriesUseCase {
  private readonly dreamEntryRepository = new DreamEntryRepository()

  execute = async (userId: string, query: GetDreamEntriesQuery): Promise<DreamEntry[]> => {
    const { from, to, withLabels, limit, cursor } = Value.Decode(GetDreamEntriesQuery, query)
    const after = cursor ? decodeDreamCursor(userId, cursor) : null
    const rows = await this.dreamEntryRepository.getMany({
      where: {
        userId,
        ...(after
          ? {
              AND: [
                {
                  OR: [
                    { localDayKey: { lt: after.localDayKey } },
                    { localDayKey: after.localDayKey, id: { gt: after.id } },
                  ],
                },
              ],
            }
          : {}),
        ...(from !== undefined || to !== undefined
          ? {
              localDayKey: {
                ...(from !== undefined ? { gte: from } : {}),
                ...(to !== undefined ? { lte: to } : {}),
              },
            }
          : {}),
      },
      orderBy:
        withLabels || cursor || limit
          ? [{ localDayKey: 'desc' }, { id: 'asc' }]
          : { localDayKey: 'desc' },
      take: withLabels || cursor || limit ? (limit ?? 30) : MAX_DREAMS_PER_REQUEST,
    })
    if (!withLabels) return rows.map(encodeDreamEntry)
    const labels = await dreamLabels(
      userId,
      rows.map((row) => row.id),
    )
    return rows.map((row) =>
      Value.Encode(DreamEntry, {
        ...encodeDreamEntry(row),
        labels: row.safetyFlag === true ? [] : (labels.get(row.id) ?? []),
        support: row.safetyFlag === true,
      }),
    )
  }
}
