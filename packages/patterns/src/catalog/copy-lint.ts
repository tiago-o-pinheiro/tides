import type { PatternCopyLang } from './types'

export interface CopyLintRules {
  banned: string[]
  modalMarkers: string[]
  lunarHedge: string
}

export const LINT_RULES: Record<PatternCopyLang, CopyLintRules> = {
  en: {
    banned: [
      'causes',
      'makes',
      'because',
      'will',
      'tomorrow',
      'should',
      'try',
      'must',
      'need to',
      'avoid',
      'predicts',
      'always',
      'never',
      'data',
      'entries',
      'logged',
      'streak',
    ],
    modalMarkers: ['may', 'might', 'tend', 'tends', 'seem', 'seems', 'some people'],
    lunarHedge: 'you may too',
  },
  es: {
    banned: [
      'porque',
      'provoca',
      'causa',
      'hace que',
      'deberías',
      'debería',
      'intenta',
      'evita',
      'procura',
      'mañana',
      'siempre',
      'nunca',
      'datos',
      'registros',
      'entradas',
      'sentirás',
      'estarás',
      'notarás',
      'serás',
      'tendrás',
    ],
    modalMarkers: ['puede', 'puede que', 'quizá', 'parece', 'tiende', 'hay quien'],
    lunarHedge: 'puede que tú también',
  },
  'pt-br': {
    banned: [
      'porque',
      'provoca',
      'causa',
      'faz com que',
      'deveria',
      'tente',
      'evite',
      'procure',
      'amanhã',
      'sempre',
      'nunca',
      'dados',
      'registros',
      'entradas',
      'vai se sentir',
      'vai notar',
      'vai perceber',
      'vai sentir',
      'será',
      'estará',
      'sentirá',
    ],
    modalMarkers: ['pode', 'podem', 'talvez', 'parece', 'parecem', 'tende', 'tendem', 'tem gente'],
    lunarHedge: 'pode ser que você seja',
  },
}

const isWordChar = (char: string | undefined): boolean =>
  char !== undefined && /[\p{L}\p{N}]/u.test(char)

const containsToken = (text: string, token: string, allowSuffix: boolean): boolean => {
  const haystack = text.toLowerCase()
  const needle = token.toLowerCase()
  let from = 0
  while (from <= haystack.length - needle.length) {
    const at = haystack.indexOf(needle, from)
    if (at === -1) return false
    const boundaryBefore = !isWordChar(haystack[at - 1])
    const boundaryAfter = allowSuffix || !isWordChar(haystack[at + needle.length])
    if (boundaryBefore && boundaryAfter) return true
    from = at + 1
  }
  return false
}

export interface CopyLintOptions {
  requireModal?: boolean
  requireLunarHedge?: boolean
}

export const lintPatternCopy = (
  text: string,
  lang: PatternCopyLang,
  options: CopyLintOptions = {},
): string[] => {
  const rules = LINT_RULES[lang]
  const violations: string[] = []
  for (const token of rules.banned) {
    if (containsToken(text, token, false)) violations.push(`banned token: ${token}`)
  }
  if (/[0-9]/.test(text)) violations.push('digit')
  if (text.includes('%')) violations.push('percent sign')
  if (text.includes('{{')) violations.push('unresolved interpolation brace')
  if (text.includes('!') || text.includes('¡')) violations.push('exclamation mark')
  if (options.requireModal && !rules.modalMarkers.some((marker) => containsToken(text, marker, true))) {
    violations.push('missing modal register')
  }
  if (options.requireLunarHedge && !text.toLowerCase().includes(rules.lunarHedge)) {
    violations.push('missing lunar double hedge')
  }
  return violations
}
