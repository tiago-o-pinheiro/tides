import {
  MEMORY_KEYWORDS_MAX,
  MEMORY_MENTION_MAX_LENGTH,
  MEMORY_MOOD_SIGNALS,
  MEMORY_NAME_MAX_LENGTH,
  MEMORY_PEOPLE_MAX,
  MEMORY_PLACES_MAX,
  MEMORY_TERM_MAX_LENGTH,
  MEMORY_THEMES,
  MEMORY_THEMES_MAX,
  MEMORY_THREAD_FEELING_MAX_LENGTH,
  MEMORY_THREAD_LABEL_MAX_LENGTH,
} from './memory-vocabulary'

export type AiMemoryOpenThread = { label: string; feeling: string }

export type AiMemoryNamedMention = { name: string; mention: string }

export type AiMemoryBlock = {
  keywords: string[]
  moodSignal: string | null
  themes: string[]
  openThread: AiMemoryOpenThread | null
  themeWords?: Record<string, string>
  people?: AiMemoryNamedMention[]
  places?: AiMemoryNamedMention[]
}

export type AiInsightResult = {
  title: string
  body: string
}

const isStringOf = (value: unknown, max: number): value is string =>
  typeof value === 'string' && value.length > 0 && value.length <= max

const normalizeTermList = (
  value: unknown,
  max: number,
  vocabulary: readonly string[],
): string[] => {
  if (!Array.isArray(value)) return []
  const seen = new Set<string>()
  const normalized: string[] = []
  for (const entry of value) {
    if (normalized.length >= max) break
    if (typeof entry !== 'string') continue
    const trimmed = entry.trim()
    if (trimmed.length === 0 || trimmed.length > MEMORY_TERM_MAX_LENGTH) continue
    const lowered = trimmed.toLowerCase()
    if (vocabulary.length > 0 && !vocabulary.includes(lowered)) continue
    if (seen.has(lowered)) continue
    seen.add(lowered)
    normalized.push(lowered)
  }
  return normalized
}

const normalizeMoodSignal = (value: unknown): string | null => {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  if (trimmed.length === 0 || trimmed.length > MEMORY_TERM_MAX_LENGTH) return null
  const lowered = trimmed.toLowerCase()
  if (MEMORY_MOOD_SIGNALS.length > 0 && !MEMORY_MOOD_SIGNALS.includes(lowered)) return null
  return lowered
}

const normalizeOpenThread = (value: unknown): AiMemoryOpenThread | null => {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return null
  const obj = value as { label?: unknown; feeling?: unknown }
  if (typeof obj.label !== 'string' || typeof obj.feeling !== 'string') return null
  const label = obj.label.trim()
  const feeling = obj.feeling.trim()
  if (label.length === 0 || label.length > MEMORY_THREAD_LABEL_MAX_LENGTH) return null
  if (feeling.length === 0 || feeling.length > MEMORY_THREAD_FEELING_MAX_LENGTH) return null
  return { label, feeling }
}

const trimmedWithin = (value: unknown, max: number): string | null => {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed.length > 0 && trimmed.length <= max ? trimmed : null
}

const normalizeThemeWords = (value: unknown, themes: readonly string[]): Record<string, string> => {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return {}
  const words: Record<string, string> = {}
  for (const [key, fragment] of Object.entries(value)) {
    const theme = key.trim().toLowerCase()
    const mention = trimmedWithin(fragment, MEMORY_MENTION_MAX_LENGTH)
    if (mention === null || !themes.includes(theme)) continue
    words[theme] = mention
  }
  return words
}

const normalizeNamedMentions = (value: unknown, max: number): AiMemoryNamedMention[] => {
  if (!Array.isArray(value)) return []
  const mentions: AiMemoryNamedMention[] = []
  for (const item of value) {
    if (mentions.length >= max) break
    if (item === null || typeof item !== 'object' || Array.isArray(item)) continue
    const obj = item as { name?: unknown; mention?: unknown }
    const name = trimmedWithin(obj.name, MEMORY_NAME_MAX_LENGTH)
    if (name === null) continue
    const mention =
      typeof obj.mention === 'string' && obj.mention.trim().length > MEMORY_MENTION_MAX_LENGTH
        ? name
        : trimmedWithin(obj.mention, MEMORY_MENTION_MAX_LENGTH)
    if (mention === null) continue
    mentions.push({ name, mention })
  }
  return mentions
}

export const parseMemoryBlock = (value: unknown): AiMemoryBlock | null => {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return null
  const obj = value as Record<string, unknown>

  const keywords = normalizeTermList(obj['keywords'], MEMORY_KEYWORDS_MAX, [])
  const themes = normalizeTermList(obj['themes'], MEMORY_THEMES_MAX, MEMORY_THEMES)
  const moodSignal = normalizeMoodSignal(obj['moodSignal'])
  const openThread = normalizeOpenThread(obj['openThread'])

  const themeWords = normalizeThemeWords(obj['themeWords'], themes)
  const people = normalizeNamedMentions(obj['people'], MEMORY_PEOPLE_MAX)
  const places = normalizeNamedMentions(obj['places'], MEMORY_PLACES_MAX)
  const hasLabels = Object.keys(themeWords).length > 0 || people.length > 0 || places.length > 0

  if (
    keywords.length === 0 &&
    themes.length === 0 &&
    moodSignal === null &&
    openThread === null &&
    !hasLabels
  ) {
    return null
  }

  return {
    keywords,
    moodSignal,
    themes,
    openThread,
    ...(Object.keys(themeWords).length > 0 ? { themeWords } : {}),
    ...(people.length > 0 ? { people } : {}),
    ...(places.length > 0 ? { places } : {}),
  }
}

// The extraction-only call (build-extraction-prompt.ts) never returns a
// title/body, so parseAiJsonBody rejects it outright. This is its own thin
// entry point: accept either {"memory": {...}} or a bare memory-shaped
// object at the top level, so a model that forgets the wrapper still parses.
export const parseMemoryOnlyBody = (text: string): AiMemoryBlock | null => {
  try {
    const parsed: unknown = JSON.parse(text)
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) return null
    const obj = parsed as Record<string, unknown>
    return parseMemoryBlock(obj['memory']) ?? parseMemoryBlock(obj)
  } catch {
    return null
  }
}

export const parseAiJsonBody = (text: string): AiInsightResult | null => {
  try {
    const parsed: unknown = JSON.parse(text)
    if (
      parsed !== null &&
      typeof parsed === 'object' &&
      'title' in parsed &&
      'body' in parsed
    ) {
      const obj = parsed as { title: unknown; body: unknown }
      if (isStringOf(obj.title, 200) && isStringOf(obj.body, 4000)) {
        return { title: obj.title.trim(), body: obj.body.trim() }
      }
    }
    return null
  } catch {
    return null
  }
}
