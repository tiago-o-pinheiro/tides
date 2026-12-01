import { Type } from '@sinclair/typebox'
import { Models } from '@tides/models'
import { OpenThreadsQuery, SetThreadChoiceInput, ThreadEntryParams, ThreadParams } from '../schemas/thread.schema'

export const SetThreadChoiceDto = {
  tags: ['Day Page'],
  description:
    "Record the user's answer to the thread an entry offered: 'keep' makes this entry's thread the one active thread (replacing any other), 'decline' records that she passed. Idempotent. 404 when the entry is not hers or offered no thread; 409 when the entry is safety-flagged; 400 for any other choice.",
  params: ThreadEntryParams,
  body: SetThreadChoiceInput,
  response: { 200: Models.ThreadOffer },
} as const

export const GetKeptThreadDto = {
  tags: ['Day Page'],
  description:
    'Return the thread the user is keeping, or null when none is active, it has faded (14 days after she chose it), it was dropped or resumed, or its source entry is safety-flagged.',
  response: { 200: Type.Union([Models.KeptThread, Type.Null()]) },
} as const

export const DropThreadDto = {
  tags: ['Day Page'],
  description: 'Let a thread go. Owner-scoped and idempotent; 404 when the thread is not hers.',
  params: ThreadParams,
  response: { 204: Type.Null() },
} as const

export const GetOpenThreadsDto = {
  tags: ['Day Page'],
  description: 'Up to two live open or kept day threads. Listing never records a choice.',
  querystring: OpenThreadsQuery,
  response: { 200: Models.OpenThreads },
} as const

export const DropThreadOfferDto = {
  tags: ['Day Page'],
  description: 'Let an owned day thread offer go, including an offer never kept. Idempotent.',
  params: ThreadEntryParams,
  response: { 204: Type.Null() },
} as const
