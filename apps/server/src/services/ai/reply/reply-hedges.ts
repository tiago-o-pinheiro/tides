import type { SupportedLocale } from '@tides/translations'
import { foldText } from './reply-text-tools'

const CONDITIONAL_VERB = /\b\p{L}*(?:ar|er|ir|dr)ia(?:s|mos|n)?\b|\b(?:would|could|might)\b/u

const HARDENED_PLAN: Record<SupportedLocale, readonly RegExp[]> = {
  es: [/\bvas a \p{L}+(?:ar|er|ir)\b/u, /\b\p{L}{3,}(?:ar|er|ir)ás\b/u],
  'pt-br': [/\b(?:você )?vai \p{L}+(?:ar|er|ir)\b/u, /\b\p{L}{3,}(?:ar|er|ir)á\b/u],
  en: [/\byou(?:'ll| will)\b/u, /\byou(?:'re| are) going to\b/u],
}

export const hasConditionalVerb = (text: string): boolean => CONDITIONAL_VERB.test(foldText(text))

export const hasHardenedPlan = (text: string, locale: SupportedLocale): boolean => {
  const normalized = text.normalize('NFC').toLowerCase().replace(/’/gu, "'")
  return HARDENED_PLAN[locale].some((pattern) => pattern.test(normalized))
}
