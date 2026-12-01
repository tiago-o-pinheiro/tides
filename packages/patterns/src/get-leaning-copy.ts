import type { PatternCopyLang } from './catalog/types'
import { LEANING_COPY } from './catalog/leaning-copy'
import type { PatternDirection } from './types'

export interface LeaningCopy {
  body: string
}

export interface LeaningCopySelector {
  templateId: string
  direction: PatternDirection
}

export const getLeaningCopy = (
  selector: LeaningCopySelector,
  lang: PatternCopyLang,
): LeaningCopy | undefined => {
  const variants = LEANING_COPY[selector.templateId]
  if (!variants) return undefined
  const body = variants[selector.direction].body[lang]
  if (!body) return undefined
  return { body }
}
