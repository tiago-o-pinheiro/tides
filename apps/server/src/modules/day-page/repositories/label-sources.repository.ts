import { Prisma } from '@prisma/client'
import { prisma } from '../../../services/db/prisma'
import type { Models } from '@tides/models'

export type SourceCursor = { capturedAt: string; kind: 'day' | 'dream'; id: string }
export type SourceMention = { id: string; row: Models.LabelSourceRow }

export const sourceBounds = (kind: 'day' | 'dream', after: SourceCursor | null): Prisma.Sql =>
  after === null
    ? Prisma.sql`TRUE`
    : Prisma.sql`(m."capturedAt" < ${new Date(after.capturedAt)} OR
      (m."capturedAt" = ${new Date(after.capturedAt)} AND (${kind} > ${after.kind} OR
        (${kind} = ${after.kind} AND m."id" > ${after.id}))))`

export class LabelSourcesRepository {
  page = async (
    userId: string,
    labelId: string,
    kind: 'day' | 'dream',
    after: SourceCursor | null,
    take: number,
  ): Promise<SourceMention[]> => {
    const table = kind === 'day' ? Prisma.sql`"LabelMention"` : Prisma.sql`"DreamLabelMention"`
    const entries = kind === 'day' ? Prisma.sql`"MoodEntry"` : Prisma.sql`"DreamEntry"`
    const fk = kind === 'day' ? Prisma.sql`m."moodEntryId"` : Prisma.sql`m."dreamEntryId"`
    const safe =
      kind === 'day' ? Prisma.sql`e."safetyFlag" = false` : Prisma.sql`e."safetyFlag" IS NOT TRUE`
    const text = kind === 'day' ? Prisma.sql`e."reflection"` : Prisma.sql`e."text"`
    const theme =
      kind === 'day'
        ? Prisma.sql`AND (l."kind" <> 'theme' OR EXISTS (
      SELECT 1 FROM "UserMemoryFact" f WHERE f."moodEntryId" = e."id" AND f."userId" = ${userId} AND f."themes" ? l."key"))`
        : Prisma.empty
    const rows = await prisma.$queryRaw<
      Array<{
        id: string
        entryId: string
        capturedAt: Date
        localDayKey: string | null
        moodSlot: number | null
        descriptor: string
        intensity: number | null
        span: string
      }>
    >`SELECT m."id", e."id" AS "entryId", m."capturedAt", e."localDayKey", e."moodSlot", e."descriptor", m."span",
      ${kind === 'day' ? Prisma.sql`e."intensity"` : Prisma.sql`NULL`} AS "intensity"
      FROM ${table} m JOIN ${entries} e ON e."id" = ${fk} JOIN "UserLabel" l ON l."id" = m."labelId"
      WHERE m."userId" = ${userId} AND e."userId" = ${userId} AND l."userId" = ${userId} AND m."labelId" = ${labelId}
        AND m."removedAt" IS NULL AND m."staleAt" IS NULL AND ${safe}
        AND position(m."span" in ${text}) > 0 AND position(m."mention" in ${text}) > 0 ${theme}
        AND ${sourceBounds(kind, after)} ORDER BY m."capturedAt" DESC, m."id" ASC LIMIT ${take}`
    return rows.map((row) => ({
      id: row.id,
      row:
        kind === 'day'
          ? {
              kind,
              moodEntryId: row.entryId,
              capturedAt: row.capturedAt.toISOString(),
              localDayKey: row.localDayKey,
              moodSlot: row.moodSlot,
              descriptor: row.descriptor,
              intensity: row.intensity!,
              span: row.span,
            }
          : {
              kind,
              dreamEntryId: row.entryId,
              capturedAt: row.capturedAt.toISOString(),
              localDayKey: row.localDayKey!,
              moodSlot: row.moodSlot!,
              descriptor: row.descriptor,
              span: row.span,
            },
    }))
  }
}
