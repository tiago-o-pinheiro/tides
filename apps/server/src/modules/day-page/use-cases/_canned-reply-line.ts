import { translate, type SupportedLocale } from '@tides/translations'

export const FIRST_TURN_FALLBACK_IDS = ['reply.fallback.1.a', 'reply.fallback.1.b', 'reply.fallback.1.c'] as const

const FNV_OFFSET = 0x811c9dc5
const FNV_PRIME = 0x01000193

const hashOf = (value: string): number => {
  let hash = FNV_OFFSET
  for (let index = 0; index < value.length; index += 1) {
    hash = Math.imul(hash ^ value.charCodeAt(index), FNV_PRIME) >>> 0
  }
  return hash
}

export const cannedReplyLine = (turn: number, locale: SupportedLocale, replyId: string): string => {
  if (turn >= 2) return translate({ id: 'reply.close.2' }, locale)
  const id = FIRST_TURN_FALLBACK_IDS[hashOf(replyId) % FIRST_TURN_FALLBACK_IDS.length] ?? FIRST_TURN_FALLBACK_IDS[0]
  return translate({ id }, locale)
}
