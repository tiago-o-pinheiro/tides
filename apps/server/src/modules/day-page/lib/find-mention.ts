import { splitPassageSentences } from '../../insights/use-cases/_reading-passages'

export const MENTION_SPAN_MAX_CHARS = 240

export type FoundMention = { text: string; start: number; end: number }

const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')

const WORD_CHARACTER = /[\p{L}\p{N}\p{M}]/u

export const findMention = (reflection: string, words: string): FoundMention | null => {
  const needle = words.trim()
  if (needle.length === 0) return null
  const before = WORD_CHARACTER.test(needle[0] as string) ? '(?<![\\p{L}\\p{N}\\p{M}])' : ''
  const after = WORD_CHARACTER.test(needle[needle.length - 1] as string) ? '(?![\\p{L}\\p{N}\\p{M}])' : ''
  const match = new RegExp(`${before}${escapeRegExp(needle)}${after}`, 'iu').exec(reflection)
  if (match === null) return null
  return { text: match[0], start: match.index, end: match.index + match[0].length }
}

const CLAUSE_MARK = /[,;:—–]/u

const clauseAround = (span: string, start: number, end: number): { from: number; to: number } => {
  let from = 0
  for (let index = start - 1; index >= 0; index -= 1) {
    if (CLAUSE_MARK.test(span[index] as string)) {
      from = index + 1
      break
    }
  }
  let to = span.length
  for (let index = end; index < span.length; index += 1) {
    if (CLAUSE_MARK.test(span[index] as string)) {
      to = index
      break
    }
  }
  return { from, to }
}

const enclosingSentence = (reflection: string, found: FoundMention): { from: number; to: number } => {
  let cursor = 0
  for (const sentence of splitPassageSentences(reflection)) {
    const from = reflection.indexOf(sentence, cursor)
    if (from === -1) continue
    const to = from + sentence.length
    cursor = to
    if (found.start >= from && found.start < to) return { from, to: Math.max(to, found.end) }
  }
  return { from: found.start, to: found.end }
}

export const spanOfMention = (reflection: string, found: FoundMention): string => {
  const sentence = enclosingSentence(reflection, found)
  const whole = reflection.slice(sentence.from, sentence.to)
  if (whole.trim().length <= MENTION_SPAN_MAX_CHARS) return whole.trim()

  const clause = clauseAround(whole, found.start - sentence.from, found.end - sentence.from)
  const clauseText = whole.slice(clause.from, clause.to)
  if (clauseText.trim().length <= MENTION_SPAN_MAX_CHARS) return clauseText.trim()

  const mentionLength = found.end - found.start
  const windowStart = Math.max(
    0,
    Math.min(found.start - sentence.from - Math.floor((MENTION_SPAN_MAX_CHARS - mentionLength) / 2), whole.length - MENTION_SPAN_MAX_CHARS),
  )
  return whole.slice(windowStart, windowStart + MENTION_SPAN_MAX_CHARS).trim()
}
