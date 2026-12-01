import {
  EssayParams,
  EssayState,
  GetEssayStatesResponse,
  GetEssaysQuery,
  GetEssaysResponse,
  UnpinEssayQuery,
} from '../schemas/essays.schema'

export const GetEssaysDto = {
  tags: ['Essays'],
  description:
    'The essays published in one locale, identical for every user. An essay missing the locale is absent; there is no fallback. Answers 304 when `If-None-Match` carries the current ETag.',
  querystring: GetEssaysQuery,
  response: { 200: GetEssaysResponse },
} as const

export const GetEssayStatesDto = {
  tags: ['Essays'],
  description: "The authenticated user's pinned and dismissed essays.",
  response: { 200: GetEssayStatesResponse },
} as const

export const PinEssayDto = {
  tags: ['Essays'],
  description: 'Pin an essay. Idempotent. Clears a dismissal of the same essay.',
  params: EssayParams,
  response: { 200: EssayState },
} as const

export const UnpinEssayDto = {
  tags: ['Essays'],
  description:
    'Unpin an essay. Idempotent. With `withhold=week` the release is recorded as `releasedAt`, so the essay stays out of the suggestion for the rest of the reader\'s week on every device.',
  params: EssayParams,
  querystring: UnpinEssayQuery,
  response: { 200: EssayState },
} as const

export const DismissEssayDto = {
  tags: ['Essays'],
  description: 'Dismiss an essay for good. Idempotent. Clears a pin of the same essay.',
  params: EssayParams,
  response: { 200: EssayState },
} as const

export const UndismissEssayDto = {
  tags: ['Essays'],
  description: 'Undo a dismissal. Idempotent.',
  params: EssayParams,
  response: { 200: EssayState },
} as const
