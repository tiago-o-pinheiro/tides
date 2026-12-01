import type { PatternVerdict } from './types'
import type { PatternCopyLang } from './catalog/types'
import { PATTERN_COPY } from './catalog/pattern-copy'

export interface PatternCopy {
  title: string
  body: string
}

const variantOf = (verdict: PatternVerdict): string | undefined => {
  if (verdict.templateId === 'pattern-moon-phase') return verdict.detail
  if (verdict.templateId === 'pattern-weather-kind') {
    return verdict.detail === undefined ? undefined : `${verdict.detail}-${verdict.direction}`
  }
  return verdict.direction
}

export const getPatternCopy = (
  verdict: PatternVerdict,
  lang: PatternCopyLang,
): PatternCopy | undefined => {
  const variants = PATTERN_COPY[verdict.templateId]
  if (!variants) return undefined
  const variant = variantOf(verdict)
  if (variant === undefined) return undefined
  const leaf = variants[variant]
  if (!leaf) return undefined
  const title = leaf.title[lang]
  const body = leaf.body[lang]
  if (!title || !body) return undefined
  return { title, body }
}

export const interpolateSign = (copy: string, localizedSignName: string): string =>
  copy.split('${sign}').join(localizedSignName)
