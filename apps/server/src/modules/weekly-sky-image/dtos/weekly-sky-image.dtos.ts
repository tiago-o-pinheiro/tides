import { Type } from '@sinclair/typebox'

export const GetWeeklySkyImageDto = {
  tags: ['Sky images'],
  description:
    'The shared sky image of one week, identical for every user. Never triggers generation. Answers 304 when `If-None-Match` carries the current ETag, and 404 for anything that is not a ready, reachable week.',
  params: Type.Object({ weekKey: Type.String() }),
} as const
