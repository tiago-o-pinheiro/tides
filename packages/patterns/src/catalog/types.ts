import type { PatternDirection } from '../types'

export type PatternCopyLang = 'en' | 'es' | 'pt-br'

export type LangCopy = Partial<Record<PatternCopyLang, string>>

export interface PatternCopyLeaf {
  title: LangCopy
  body: LangCopy
}

export type PatternCopyVariants = Record<string, PatternCopyLeaf>

export interface LeaningCopyLeaf {
  body: LangCopy
}

export type LeaningCopyVariants = Record<PatternDirection, LeaningCopyLeaf>
