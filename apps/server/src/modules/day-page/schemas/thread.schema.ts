import { Type, type Static } from '@sinclair/typebox'
import { Models } from '@tides/models'

export const THREAD_CHOICES = ['keep', 'decline'] as const
export type ThreadChoiceValue = (typeof THREAD_CHOICES)[number]

export const SetThreadChoiceInput = Models.SetThreadChoiceInput
export type SetThreadChoiceInput = Models.SetThreadChoiceInput

export const ThreadEntryParams = Type.Object({ id: Type.String() })
export type ThreadEntryParams = Static<typeof ThreadEntryParams>

export const OpenThreadsQuery = Type.Object({
  limit: Type.Optional(Type.Integer({ minimum: 1, maximum: 2, default: 2 })),
})

export const ThreadParams = Type.Object({ id: Type.String() })
export type ThreadParams = Static<typeof ThreadParams>
