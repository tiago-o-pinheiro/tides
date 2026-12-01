import { Type } from '@sinclair/typebox'
import { Value } from '@sinclair/typebox/value'
import { Models } from '@tides/models'
import { DomainError } from '../../../core/errors/domain-error'
import { UserLabelRepository } from '../repositories/user-label.repository'
import {
  LabelSourcesRepository,
  type SourceCursor,
  type SourceMention,
} from '../repositories/label-sources.repository'

export const LabelSourcesQuery = Type.Object({
  cursor: Type.Optional(Type.String({ maxLength: 2048 })),
  limit: Type.Optional(Type.Integer({ minimum: 1, maximum: 30 })),
})
const Cursor = Type.Object({
  version: Type.Literal(1),
  userId: Type.String(),
  labelId: Type.String(),
  capturedAt: Type.String({ format: 'date-time' }),
  kind: Type.Union([Type.Literal('day'), Type.Literal('dream')]),
  id: Type.String({ minLength: 1 }),
})
export const encodeSourceCursor = (userId: string, labelId: string, cursor: SourceCursor): string =>
  Buffer.from(JSON.stringify({ version: 1, userId, labelId, ...cursor })).toString('base64url')
export const decodeSourceCursor = (
  userId: string,
  labelId: string,
  encoded: string,
): SourceCursor => {
  try {
    const cursor = Value.Decode(Cursor, JSON.parse(Buffer.from(encoded, 'base64url').toString()))
    if (cursor.userId !== userId || cursor.labelId !== labelId) throw new Error('scope')
    return cursor
  } catch {
    throw new DomainError({ code: 'INVALID_CURSOR', message: 'Malformed cursor.', statusCode: 400 })
  }
}
export const compareSources = (a: SourceMention, b: SourceMention): number =>
  Date.parse(b.row.capturedAt) - Date.parse(a.row.capturedAt) ||
  (a.row.kind < b.row.kind
    ? -1
    : a.row.kind > b.row.kind
      ? 1
      : a.id < b.id
        ? -1
        : a.id > b.id
          ? 1
          : 0)

export class GetLabelSourcesUseCase {
  execute = async (
    userId: string,
    labelId: string,
    query: { cursor?: string; limit?: number },
  ): Promise<Models.LabelSources> => {
    const { cursor, limit = 20 } = Value.Decode(LabelSourcesQuery, query)
    const label = await new UserLabelRepository().getUnique({ where: { id: labelId } })
    if (!label || label.userId !== userId)
      throw new DomainError({ code: 'NOT_FOUND', message: 'Label not found.', statusCode: 404 })
    const after = cursor ? decodeSourceCursor(userId, labelId, cursor) : null
    const repository = new LabelSourcesRepository()
    const [days, dreams] = await Promise.all([
      repository.page(userId, labelId, 'day', after, limit + 1),
      repository.page(userId, labelId, 'dream', after, limit + 1),
    ])
    const merged = [...days, ...dreams].sort(compareSources)
    const page = merged.slice(0, limit)
    const last = page.at(-1)
    return Value.Encode(Models.LabelSources, {
      label: { labelId, kind: label.kind, key: label.key, display: label.display },
      rows: page.map((mention) => mention.row),
      nextCursor:
        merged.length > limit && last
          ? encodeSourceCursor(userId, labelId, {
              id: last.id,
              kind: last.row.kind,
              capturedAt: last.row.capturedAt,
            })
          : null,
    })
  }
}
