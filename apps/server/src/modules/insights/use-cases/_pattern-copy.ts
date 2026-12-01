import type { Prisma } from '@prisma/client'
import type { SupportedLocale, TranslationKey } from '@tides/translations'
import { dictionaries } from '@tides/translations'
import {
  interpolateSign,
  type LagFrame,
  type PatternAuditEnvelope,
  type PatternCopy,
  type PatternDirection,
  type PatternVerdict,
} from '@tides/patterns'

const SIGN_TRANSLATION_KEY: Record<string, TranslationKey> = {
  aries: 'astro.sign.aries',
  taurus: 'astro.sign.taurus',
  gemini: 'astro.sign.gemini',
  cancer: 'astro.sign.cancer',
  leo: 'astro.sign.leo',
  virgo: 'astro.sign.virgo',
  libra: 'astro.sign.libra',
  scorpio: 'astro.sign.scorpio',
  sagittarius: 'astro.sign.sagittarius',
  capricorn: 'astro.sign.capricorn',
  aquarius: 'astro.sign.aquarius',
  pisces: 'astro.sign.pisces',
}

export const localizedSignName = (sign: string, locale: SupportedLocale): string => {
  const key = SIGN_TRANSLATION_KEY[sign.toLowerCase()]
  if (!key) return sign
  return dictionaries[locale][key] ?? sign
}

export const applySignInterpolation = (
  copy: PatternCopy,
  verdict: PatternVerdict,
  locale: SupportedLocale,
): PatternCopy | null => {
  if (verdict.templateId !== 'pattern-moon-sign') return copy
  if (verdict.detail === undefined) return null
  const signName = localizedSignName(verdict.detail, locale)
  return {
    title: interpolateSign(copy.title, signName),
    body: interpolateSign(copy.body, signName),
  }
}

const isPatternDirection = (value: unknown): value is PatternDirection =>
  value === 'higher' || value === 'lower'

const isLagFrame = (value: unknown): value is LagFrame =>
  value === 'same-day' || value === 'day-before' || value === 'trend'

// Reconstructs enough of a PatternVerdict from a persisted pattern row's
// contextJson to re-resolve copy at serve time for the requested locale —
// the row's stored title/body were fixed at dispatch-locale.
export const patternVerdictFromContext = (
  raw: Prisma.JsonValue | null,
): PatternVerdict | null => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const obj = raw as Record<string, unknown>
  const templateId = typeof obj.templateId === 'string' ? obj.templateId : null
  const eventKey = typeof obj.eventKey === 'string' ? obj.eventKey : null
  const variable = typeof obj.variable === 'string' ? obj.variable : null
  const direction = isPatternDirection(obj.direction) ? obj.direction : null
  const lagFrame = isLagFrame(obj.lagFrame) ? obj.lagFrame : null
  if (templateId === null || eventKey === null || variable === null || direction === null || lagFrame === null) {
    return null
  }
  const detail = typeof obj.detail === 'string' ? obj.detail : undefined
  return {
    templateId,
    eventKey,
    variable,
    direction,
    lagFrame,
    moodTarget: 'intensity',
    contextJson: raw as unknown as PatternAuditEnvelope,
    priority: 0,
    ...(detail !== undefined ? { detail } : {}),
  }
}
