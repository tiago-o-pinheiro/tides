import { Type, type Static } from '@sinclair/typebox'

export const Session = Type.Object({
  id: Type.String(),
  userId: Type.String(),
  createdAt: Type.String({ format: 'date-time' }),
  lastUsedAt: Type.String({ format: 'date-time' }),
  expiresAt: Type.String({ format: 'date-time' }),
})
export type Session = Static<typeof Session>
