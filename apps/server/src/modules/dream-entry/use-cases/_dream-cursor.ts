import { Type } from '@sinclair/typebox'
import { Value } from '@sinclair/typebox/value'
import { DomainError } from '../../../core/errors/domain-error'

const Cursor = Type.Object({
  version: Type.Literal(1),
  userId: Type.String(),
  localDayKey: Type.String({ format: 'date' }),
  id: Type.String({ minLength: 1 }),
})
export const dreamCursor = (userId: string, localDayKey: string, id: string): string =>
  Buffer.from(JSON.stringify({ version: 1, userId, localDayKey, id })).toString('base64url')
export const decodeDreamCursor = (userId: string, cursor: string) => {
  try {
    const decoded: unknown = JSON.parse(Buffer.from(cursor, 'base64url').toString())
    const value = Value.Decode(Cursor, decoded)
    if (value.userId !== userId) throw new Error('scope')
    return value
  } catch {
    throw new DomainError({ code: 'INVALID_CURSOR', message: 'Malformed cursor.', statusCode: 400 })
  }
}
