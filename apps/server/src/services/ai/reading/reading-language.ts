import type { SupportedLocale } from '@tides/translations'

const READING_LOCALES: readonly SupportedLocale[] = ['es', 'pt-br', 'en']

const FUNCTION_WORDS: Record<SupportedLocale, ReadonlySet<string>> = {
  es: new Set([
    'el', 'la', 'los', 'las', 'del', 'al', 'y', 'en', 'con', 'un', 'una', 'unos', 'unas',
    'es', 'fue', 'están', 'estás', 'estaba', 'estabas', 'ha', 'han', 'hay', 'hemos', 'habéis', 'había',
    'lo', 'le', 'les', 'pero', 'muy', 'hoy', 'ayer', 'qué', 'cómo', 'cuál', 'cuándo', 'dónde', 'quién',
    'sin', 'ya', 'eso', 'esto', 'ese', 'esa', 'esos', 'esas', 'ni', 'cuando', 'también', 'después',
    'donde', 'tú', 'tu', 'tus', 'su', 'sus', 'mi', 'mis', 'más', 'aún', 'todavía', 'mientras', 'hasta',
    'otra', 'otro', 'otras', 'otros', 'ahora', 'aquí', 'allí', 'entonces', 'nadie', 'siempre',
    'hecho', 'dicho', 'mismo', 'misma', 'vuestro', 'vuestra', 'sí',
  ]),
  'pt-br': new Set([
    'o', 'das', 'na', 'nas', 'num', 'numa', 'um', 'uma', 'uns', 'umas', 'em', 'com', 'e', 'é',
    'você', 'vocês', 'ao', 'aos', 'à', 'às', 'pra', 'pro', 'pros', 'pras', 'não', 'mas',
    'muito', 'muita', 'muitos', 'muitas', 'hoje', 'ontem', 'foi', 'isso', 'isto', 'esse', 'essa',
    'esses', 'essas', 'sem', 'já', 'também', 'depois', 'quando', 'onde', 'ele', 'ela', 'eles', 'elas',
    'seu', 'sua', 'seus', 'suas', 'nem', 'ainda', 'aqui', 'mais', 'até', 'pelo', 'pela', 'pelos',
    'pelas', 'tem', 'têm', 'são', 'há', 'estava', 'estão', 'agora', 'então', 'outra', 'outro',
    'outras', 'outros', 'sempre', 'ninguém', 'meu', 'minha', 'meus', 'minhas', 'dele', 'dela', 'lá',
    'mesmo', 'mesma', 'vai', 'tá', 'tô', 'ficou', 'quem', 'qual',
  ]),
  en: new Set([
    'the', 'and', 'you', 'your', 'yours', 'yourself', 'to', 'of', 'in', 'it', 'its', 'is', 'was',
    'were', 'are', 'that', 'this', 'these', 'those', 'with', 'on', 'at', 'by', 'from', 'what', 'how',
    'when', 'where', 'which', 'who', 'why', 'but', 'not', 'have', 'had', 'did', 'does', 'be', 'been',
    'an', 'or', 'all', 'after', 'about', 'before', 'into', 'would', 'could', 'will', 'just', 'still',
    'today', 'there', 'their', 'they', 'them', 'she', 'his', 'her', 'him', 'we', 'our', 'my', 'if',
    'than', 'then', 'up', 'out', 'so', 'one', 'again', 'can', 'said', 'went', 'got',
  ]),
}

export const READING_FOREIGN_MIN_HITS = 3

const QUOTED_SPAN = /«[^»]*»|“[^”]*”|"[^"]*"/gu

const tokensOf = (text: string): string[] => text.normalize('NFC').toLowerCase().match(/\p{L}+/gu) ?? []

export type LanguageHits = Record<SupportedLocale, number>

type WordSpan = { word: string; capitalised: boolean; startsSentence: boolean }

const SENTENCE_END_OR_OPENER = /[.!?…¿¡\n"“«(\[]/u

const isCapitalised = (word: string): boolean => {
  const first = word.charAt(0)
  const isUpper = first !== first.toLowerCase()
  return isUpper && !(word.length > 1 && word === word.toUpperCase())
}

const wordSpansOf = (text: string): WordSpan[] => {
  const normalized = text.normalize('NFC')
  return [...normalized.matchAll(/\p{L}+/gu)].map((match) => {
    const before = normalized.slice(0, match.index).trimEnd()
    return {
      word: match[0],
      capitalised: isCapitalised(match[0]),
      startsSentence: before.length === 0 || SENTENCE_END_OR_OPENER.test(before.charAt(before.length - 1)),
    }
  })
}

const countableTokensOf = (text: string): string[] => {
  const spans = wordSpansOf(text)
  return spans
    .filter((span, index) => {
      if (!span.capitalised) return true
      if (!span.startsSentence) return false
      return !spans[index + 1]?.capitalised
    })
    .map((span) => span.word.toLowerCase())
}

export const functionWordHits = (text: string, theirWords: ReadonlySet<string>): LanguageHits => {
  const hits: LanguageHits = { es: 0, 'pt-br': 0, en: 0 }
  for (const token of countableTokensOf(text.replace(QUOTED_SPAN, ' '))) {
    if (theirWords.has(token)) continue
    for (const locale of READING_LOCALES) {
      if (FUNCTION_WORDS[locale].has(token)) hits[locale] += 1
    }
  }
  return hits
}

export const entryLanguageOf = (entry: string): SupportedLocale | null => {
  const hits = functionWordHits(entry, new Set())
  const [top, runnerUp] = [...READING_LOCALES].sort((a, b) => hits[b] - hits[a])
  if (top === undefined || runnerUp === undefined) return null
  return hits[top] >= READING_FOREIGN_MIN_HITS && hits[top] > hits[runnerUp] ? top : null
}

const mostHits = (hits: LanguageHits, locales: readonly SupportedLocale[]): number =>
  Math.max(0, ...locales.map((locale) => hits[locale]))

const holdsLanguages = (
  text: string,
  allowed: ReadonlySet<SupportedLocale>,
  theirWords: ReadonlySet<string>,
): boolean => {
  const hits = functionWordHits(text, theirWords)
  const allowedHits = mostHits(hits, READING_LOCALES.filter((locale) => allowed.has(locale)))
  const otherHits = mostHits(hits, READING_LOCALES.filter((locale) => !allowed.has(locale)))
  return otherHits < READING_FOREIGN_MIN_HITS || otherHits <= allowedHits
}

export type ReadingLanguageContext = {
  locale: SupportedLocale
  entry: string
  earlierWords: readonly string[]
}

export const readingLanguageHolds = (parts: readonly string[], context: ReadingLanguageContext): boolean => {
  const entryLanguage = entryLanguageOf(context.entry)
  const allowed = new Set<SupportedLocale>(entryLanguage === null ? [context.locale] : [context.locale, entryLanguage])
  const theirWords = new Set([context.entry, ...context.earlierWords].flatMap(tokensOf))
  return [parts.join('\n'), ...parts].every((part) => holdsLanguages(part, allowed, theirWords))
}

export const replyLanguageHolds = (text: string, locale: SupportedLocale): boolean => {
  const hits = functionWordHits(text, new Set())
  const strongestOther = mostHits(hits, READING_LOCALES.filter((other) => other !== locale))
  if (strongestOther >= 1 && strongestOther > hits[locale]) return false
  return holdsLanguages(text, new Set<SupportedLocale>([locale]), new Set())
}
