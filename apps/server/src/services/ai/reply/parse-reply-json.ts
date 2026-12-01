import type { SupportedLocale } from '@tides/translations'
import { replyLanguageHolds } from '../reading/reading-language'
import { hardTextRules, invalidTextRules } from './reply-guards'

export const REPLY_TEXT_HARD_MAX_CHARS = 700

export type ParseReplyOptions = {
  locale: SupportedLocale
  entry: string
  replyNow: string
}

const shapedText = (raw: string, options: ParseReplyOptions): string | null => {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return null
  }
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) return null
  const keys = Object.keys(parsed)
  if (keys.length !== 1 || keys[0] !== 'text') return null
  const { text } = parsed as { text: unknown }
  if (typeof text !== 'string') return null
  const trimmed = text.trim()
  if (trimmed.length === 0 || trimmed.length > REPLY_TEXT_HARD_MAX_CHARS) return null
  return trimmed
}

export const parseReplyShape = (raw: string, options: ParseReplyOptions): string | null => {
  const trimmed = shapedText(raw, options)
  if (trimmed === null) return null
  if (hardTextRules(trimmed, options.replyNow, options.locale, options.entry).length > 0) return null
  return replyLanguageHolds(trimmed, options.locale) ? trimmed : null
}

export const parseReplyJson = (raw: string, options: ParseReplyOptions): string | null => {
  const trimmed = shapedText(raw, options)
  if (trimmed === null) return null
  if (invalidTextRules(trimmed, options.replyNow, options.locale, options.entry).length > 0) return null
  return replyLanguageHolds(trimmed, options.locale) ? trimmed : null
}
