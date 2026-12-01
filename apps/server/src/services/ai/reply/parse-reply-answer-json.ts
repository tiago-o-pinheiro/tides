import type { SupportedLocale } from '@tides/translations'
import { scanRegisterViolations } from '../scan-register-violations'
import { replyLanguageHolds } from '../reading/reading-language'
import {
  IMPERATIVE_PHRASES,
  REGISTER_BANNED_PHRASES,
  REPLY_ANSWER_SENTENCES_MAX,
  REPLY_ANSWER_WORDS_MAX,
} from './reply-answer-lexicons'
import { speaksInFirstPerson } from './reply-answer-first-person'
import { hardAnswerRules, invalidAnswerRules, type ReplyAnswerEvidence } from './reply-answer-evidence'
import { REPLY_LEXICONS } from './reply-lexicons'

export const REPLY_ANSWER_HARD_MAX_CHARS = 500

export type ParsedReplyAnswer = { kind: 'answer'; text: string } | { kind: 'close' }

const QUESTION_MARK = /[?¿？﹖︖]/u
const QUOTED_SPAN = /«[^»]*»|“[^”]*”|"[^"]*"/gu
const SENTENCE_END = /[.!?…]+(?=\s|$)/gu

const foldText = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[’‘`´]/gu, "'")

const tokensOf = (text: string): string[] =>
  foldText(text)
    .replace(/[^\p{L}\p{N}']+/gu, ' ')
    .split(' ')
    .filter((token) => token.length > 0)

const hasPhrase = (padded: string, phrase: string): boolean => padded.includes(` ${phrase} `)

const paddedOf = (text: string): string => ` ${tokensOf(text).join(' ')} `

const sentenceCount = (text: string): number =>
  text.split(SENTENCE_END).filter((segment) => segment.trim().length > 0).length

const wordCount = (text: string): number => text.trim().split(/\s+/u).length

const givesAdvice = (padded: string, locale: SupportedLocale): boolean =>
  IMPERATIVE_PHRASES[locale].some((phrase) => hasPhrase(padded, phrase))

const opensWithBannedVerb = (text: string, locale: SupportedLocale): boolean => {
  const tokens = tokensOf(text)
  return REPLY_LEXICONS[locale].bannedOpenings.some((opening) =>
    opening.split(' ').every((token, index) => tokens[index] === token),
  )
}

export const answerRegisterHolds = (text: string, locale: SupportedLocale): boolean => {
  if (text.length === 0 || text.length > REPLY_ANSWER_HARD_MAX_CHARS) return false
  if (wordCount(text) > REPLY_ANSWER_WORDS_MAX || sentenceCount(text) > REPLY_ANSWER_SENTENCES_MAX) return false
  if (QUESTION_MARK.test(text)) return false
  const padded = paddedOf(text.replace(QUOTED_SPAN, ' '))
  if (givesAdvice(padded, locale)) return false
  if (REGISTER_BANNED_PHRASES.some((phrase) => hasPhrase(padded, phrase))) return false
  if (speaksInFirstPerson(text, locale) || opensWithBannedVerb(text, locale)) return false
  if (scanRegisterViolations({ locale, title: '', body: text }).length > 0) return false
  return replyLanguageHolds(text, locale)
}

const answerShape = (raw: string): { kind: 'close' } | { kind: 'answer'; text: string } | null => {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return null
  }
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) return null
  const keys = Object.keys(parsed).sort()
  if (keys.length !== 2 || keys[0] !== 'kind' || keys[1] !== 'text') return null
  const { kind, text } = parsed as { kind: unknown; text: unknown }
  if (typeof text !== 'string') return null
  if (kind === 'close') return { kind: 'close' }
  if (kind !== 'answer') return null
  return { kind: 'answer', text: text.trim() }
}

export const parseReplyAnswerShape = (
  raw: string,
  locale: SupportedLocale,
  evidence: ReplyAnswerEvidence,
): ParsedReplyAnswer | null => {
  const shape = answerShape(raw)
  if (shape === null || shape.kind === 'close') return shape
  if (!answerRegisterHolds(shape.text, locale)) return null
  return hardAnswerRules(shape.text, evidence, locale).length === 0 ? shape : null
}

export const parseReplyAnswerJson = (
  raw: string,
  locale: SupportedLocale,
  evidence: ReplyAnswerEvidence,
): ParsedReplyAnswer | null => {
  const shape = answerShape(raw)
  if (shape === null || shape.kind === 'close') return shape
  if (!answerRegisterHolds(shape.text, locale)) return null
  return invalidAnswerRules(shape.text, evidence, locale).length === 0 ? shape : null
}
