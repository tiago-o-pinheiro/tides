export type AiEffort = 'light' | 'standard' | 'deep' | 'reading' | 'reply' | 'verify'

export const AI_EFFORTS: readonly AiEffort[] = ['light', 'standard', 'deep', 'reading', 'reply', 'verify']

export type AiSurface =
  | 'insight-daily'
  | 'insight-weekly'
  | 'mindset'
  | 'horoscope'
  | 'natal-story'
  | 'memory-backfill'
  | 'memory-daily'
  | 'memory-dream'
  | 'memory-mindset'
  | 'memory-reextract'
  | 'entry-reply'
  | 'entry-reply-answer'
  | 'entry-reply-verify'

export const SURFACE_EFFORT: Readonly<Record<AiSurface, AiEffort>> = {
  'memory-daily': 'light',
  'memory-dream': 'light',
  'memory-mindset': 'light',
  'memory-backfill': 'light',
  'memory-reextract': 'light',
  'insight-daily': 'reading',
  mindset: 'standard',
  'entry-reply': 'reply',
  'entry-reply-answer': 'deep',
  'entry-reply-verify': 'verify',
  'insight-weekly': 'deep',
  horoscope: 'deep',
  'natal-story': 'deep',
}

export type AiSurfaceFamily =
  'daily-insight' | 'memory' | 'weekly-reflection' | 'weekly-horoscope' | 'natal-story' | 'reply'

export const AI_SURFACE_FAMILIES: readonly AiSurfaceFamily[] = [
  'daily-insight',
  'memory',
  'weekly-reflection',
  'weekly-horoscope',
  'natal-story',
  'reply',
]

export const SURFACE_FAMILY: Readonly<Record<AiSurface, AiSurfaceFamily>> = {
  'insight-daily': 'daily-insight',
  mindset: 'daily-insight',
  'memory-daily': 'memory',
  'memory-dream': 'memory',
  'memory-mindset': 'memory',
  'memory-backfill': 'memory',
  'memory-reextract': 'memory',
  'insight-weekly': 'weekly-reflection',
  horoscope: 'weekly-horoscope',
  'natal-story': 'natal-story',
  'entry-reply': 'reply',
  'entry-reply-answer': 'reply',
  'entry-reply-verify': 'reply',
}

export const isAiSurface = (value: string): value is AiSurface =>
  Object.hasOwn(SURFACE_EFFORT, value)
