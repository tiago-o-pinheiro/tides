import { tokensOf } from './reply-text-tools'

const GENDERED_REFLEXIVE = /(?:^|[^\p{L}])(?:(?:tú|ti) (?:mismo|misma)|você (?:mesmo|mesma))(?![\p{L}])/iu
const ENGLISH_GENDERED_REFLEXIVE = /\b(?:you|your)\b(?:\s+\p{L}+){0,2}\s+(?:himself|herself)\b/iu
const CLAUSE_BREAK = /([.,;:!?…\n]|\b(?:que|pero|porque|quando|cuando|mientras|enquanto|but|because|when|while|e|y|and|ou)\b)/giu
const HARD_BREAK = /[.;:!?…\n]/u
const COORDINATOR = /^(?:e|y|and|ou)$/iu

const SPANISH_READER_PREDICATES: readonly string[] = [
  'estas', 'estabas', 'estuviste', 'has estado', 'eres', 'eras', 'fuiste', 'te sientes', 'te sientas', 'te sentiste',
  'te sentias', 'sentirte', 'te ves', 'pareces', 'te quedas', 'te quedaste', 'te has quedado', 'quedas', 'quedaste',
  'te has sentido', 'te encuentras', 'te notas', 'te pones', 'te has puesto', 'te muestras', 'sigues',
  'has vuelto', 'vuelves', 'volviste', 'has acabado', 'acabaste', 'has terminado', 'terminaste', 'has llegado',
  'llegaste', 'te has ido', 'has salido', 'saliste', 'has estado',
]

const PORTUGUESE_READER_VERBS: ReadonlySet<string> = new Set([
  'esta', 'estava', 'e', 'foi', 'era', 'fica', 'ficou', 'ficava', 'voltou', 'volta', 'acabou', 'terminou', 'parece',
  'parecia', 'chegou', 'saiu', 'sente', 'sentiu', 'sentia', 'continua', 'continuou', 'segue', 'seguiu', 'anda',
  'andou', 'estado', 'ficado',
])

const PORTUGUESE_ELIDED_SUBJECT_VERBS: ReadonlySet<string> = new Set(['ficou', 'voltou', 'acabou', 'terminou', 'chegou', 'saiu'])

const PORTUGUESE_STRICT_ELIDED_VERBS: ReadonlySet<string> = new Set(['esta', 'estava', 'sente', 'fica', 'anda', 'continua'])

const PORTUGUESE_INTRODUCTORY_WORDS: ReadonlySet<string> = new Set([
  'hoje', 'agora', 'ainda', 'talvez', 'depois', 'antes', 'entao', 'sempre', 'as', 'vezes', 'de', 'novo', 'ja', 'tambem',
  'nao', 'so', 'realmente', 'quase', 'ontem', 'amanha', 'aqui', 'la', 'bem', 'mal', 'muito',
])

const STRICT_AGREEMENT = /^\p{L}{3,}os[oa]$/u
const IMPERSONAL_PARTICIPLE = /^(?:registr|anot|guard|salv|grav|combin|inclu|escrit|feit|dit|marc|sinaliz)/u

const PORTUGUESE_SUBJECT_GAP: ReadonlySet<string> = new Set([
  'nao', 'ja', 'tambem', 'ainda', 'so', 'se', 'realmente', 'tem', 'tinha', 'de', 'novo',
])

const FILLERS: ReadonlySet<string> = new Set([
  'mas', 'tan', 'muy', 'mais', 'muito', 'se', 'te', 'bem', 'tao', 'ainda', 'toda', 'todo', 'todos', 'todas',
  'bien', 'mal', 'lejos', 'cerca', 'fuera', 'dentro', 'afuera', 'adentro', 'encima',
  'debajo', 'arriba', 'abajo', 'ahora', 'agora', 'nunca', 'apenas', 'nada', 'algo', 'poco', 'mucho', 'demasiado',
  'tanto', 'como', 'medio', 'meio', 'temprano', 'perto', 'fora', 'acima', 'abaixo', 'junto', 'mismo', 'mesmo',
  'quase', 'casi', 'mas',
])

const TERMINATORS: ReadonlySet<string> = new Set([
  'para', 'hasta', 'hacia', 'contra', 'bajo', 'desde', 'con', 'en', 'de', 'por', 'sin', 'sobre', 'entre', 'com', 'em',
  'no', 'na', 'nas', 'nos', 'do', 'da', 'dos', 'das', 'pelo', 'pela', 'ate', 'sem', 'a', 'ao', 'aos', 'al', 'del',
  'un', 'um', 'el', 'la', 'los', 'las', 'o', 'os', 'as', 'mi', 'tu', 'su', 'meu', 'teu', 'seu', 'minha', 'sua',
  'mis', 'tus', 'sus', 'meus', 'teus', 'seus', 'minhas', 'suas',
])

const ADVERBS: ReadonlySet<string> = new Set([
  'cedo', 'tarde', 'temprano', 'logo', 'depressa', 'tudo', 'todavia', 'luego',
])

const OTHER_DETERMINERS: ReadonlySet<string> = new Set(['otra', 'otro', 'outra', 'outro'])


const PHRASE_FILLERS: readonly (readonly string[])[] = [
  ['otra', 'vez'], ['outra', 'vez'], ['de', 'nuevo'], ['de', 'novo'], ['un', 'poco'], ['um', 'pouco'],
]

const NON_AGREEING: ReadonlySet<string> = new Set([
  'una', 'uma', 'esta', 'esa', 'este', 'ese', 'esto', 'eso', 'aquella', 'aquello', 'aquel', 'essa', 'esse', 'isso',
  'aquela', 'aquele', 'cada', 'unos', 'unas', 'umas', 'esos', 'esas', 'estos',
  'estas', 'essas', 'esses',
])

const AGREEMENT_SHAPE = /^\p{L}{3,}(?:[oa]|[oa]s)$/u
const GERUND = /ndo$/u

const GENDERED_ADJECTIVES: ReadonlySet<string> = new Set([
  'listo', 'lista', 'seguro', 'segura', 'atrevido', 'atrevida', 'preparado', 'preparada', 'cansado', 'cansada',
  'sola', 'sozinho', 'sozinha', 'pronto', 'pronta', 'tranquilo', 'tranquila', 'nervioso', 'nerviosa',
  'nervoso', 'nervosa', 'harto', 'harta', 'contento', 'contenta', 'perdido', 'perdida', 'ocupado', 'ocupada',
])

const GENDERED_PARTICIPLE = /^\p{L}{3,}[ai]d[ao]$/u

const POSTPOSED_SUBJECT_OPENERS: ReadonlySet<string> = new Set(['o', 'a', 'os', 'as', 'um', 'uma', 'seu', 'sua', 'meu', 'minha'])

const phraseFillerLengthAt = (tokens: readonly string[], index: number): number =>
  PHRASE_FILLERS.find((phrase) => phrase.every((token, offset) => tokens[index + offset] === token))?.length ?? 0

const isGenderedAgreement = (candidate: string): boolean => {
  if (GENDERED_ADJECTIVES.has(candidate) || GENDERED_PARTICIPLE.test(candidate)) return true
  if (NON_AGREEING.has(candidate) || GERUND.test(candidate)) return false
  return AGREEMENT_SHAPE.test(candidate)
}

const agreementIndex = (tokens: readonly string[], from: number, strict = false): number => {
  let cursor = from
  for (let examined = 0; examined < 4; examined += 1) {
    const candidate = tokens[cursor]
    if (candidate === undefined) return -1
    const phraseLength = phraseFillerLengthAt(tokens, cursor)
    if (phraseLength > 0) {
      cursor += phraseLength
      continue
    }
    if (strict && IMPERSONAL_PARTICIPLE.test(candidate)) return -1
    if (GENDERED_ADJECTIVES.has(candidate) || GENDERED_PARTICIPLE.test(candidate)) return cursor
    if (FILLERS.has(candidate)) {
      cursor += 1
      continue
    }
    if (TERMINATORS.has(candidate) || ADVERBS.has(candidate)) return -1
    if (OTHER_DETERMINERS.has(candidate)) {
      const following = tokens[cursor + 1]
      return following === undefined || TERMINATORS.has(following) ? cursor : -1
    }
    if (strict) {
      return STRICT_AGREEMENT.test(candidate) || (GENDERED_PARTICIPLE.test(candidate) && !IMPERSONAL_PARTICIPLE.test(candidate))
        ? cursor
        : -1
    }
    return isGenderedAgreement(candidate) ? cursor : -1
  }
  return -1
}

const agreesWithReader = (tokens: readonly string[], from: number): boolean => agreementIndex(tokens, from) >= 0

const spanishPredicateLengthAt = (tokens: readonly string[], index: number): number => {
  const matched = SPANISH_READER_PREDICATES.find((phrase) =>
    phrase.split(' ').every((token, offset) => tokens[index + offset] === token),
  )
  return matched === undefined ? 0 : matched.split(' ').length
}

type PortugueseReaderVerb = { index: number; strict: boolean; subjectGiven: boolean }

const portugueseReaderVerbOf = (tokens: readonly string[]): PortugueseReaderVerb | null => {
  let cursor = 0
  const skipIntroductoryWords = (): void => {
    while (
      tokens[cursor] !== undefined &&
      (PORTUGUESE_INTRODUCTORY_WORDS.has(tokens[cursor]!) || /mente$/u.test(tokens[cursor]!))
    ) {
      cursor += 1
    }
  }
  skipIntroductoryWords()
  const subjectGiven = tokens[cursor] === 'voce'
  if (subjectGiven) cursor += 1
  while (
    tokens[cursor] !== undefined &&
    (PORTUGUESE_SUBJECT_GAP.has(tokens[cursor]!) || PORTUGUESE_INTRODUCTORY_WORDS.has(tokens[cursor]!))
  ) {
    cursor += 1
  }
  const verb = tokens[cursor]
  if (verb === undefined || !PORTUGUESE_READER_VERBS.has(verb)) return null
  if (subjectGiven) return { index: cursor, strict: false, subjectGiven }
  if (PORTUGUESE_ELIDED_SUBJECT_VERBS.has(verb)) return { index: cursor, strict: false, subjectGiven }
  if (PORTUGUESE_STRICT_ELIDED_VERBS.has(verb)) return { index: cursor, strict: true, subjectGiven }
  return null
}

const readerPredicateIn = (tokens: readonly string[]): boolean =>
  portugueseReaderVerbOf(tokens) !== null ||
  tokens.some((_, index) => spanishPredicateLengthAt(tokens, index) > 0)

const clauseDescribesReaderWithGender = (clause: string): boolean => {
  const tokens = tokensOf(clause)
  const portugueseVerb = portugueseReaderVerbOf(tokens)
  if (portugueseVerb !== null) {
    const agreeing = agreementIndex(tokens, portugueseVerb.index + 1, portugueseVerb.strict)
    const postposedSubject = !portugueseVerb.subjectGiven && POSTPOSED_SUBJECT_OPENERS.has(tokens[agreeing + 1] ?? '')
    if (agreeing >= 0 && !postposedSubject) return true
  }
  return tokens.some((_, index) => {
    const length = spanishPredicateLengthAt(tokens, index)
    return length > 0 && agreesWithReader(tokens, index + length)
  })
}

const coordinatedClauseAgreesWithReader = (clause: string): boolean =>
  agreementIndex(tokensOf(clause), 0, true) >= 0

export const hasGenderedSelfDescription = (text: string): boolean => {
  const normalized = text.normalize('NFC')
  if (GENDERED_REFLEXIVE.test(normalized) || ENGLISH_GENDERED_REFLEXIVE.test(normalized)) return true
  const parts = normalized.split(CLAUSE_BREAK)
  let previousDescribesReader: boolean = false
  let coordinated = false
  let hardBreakSeen = false
  for (let index = 0; index < parts.length; index += 2) {
    const clause = parts[index]!
    const separator = parts[index - 1]
    if (separator !== undefined && separator !== ',') {
      if (COORDINATOR.test(separator)) coordinated = true
      else hardBreakSeen = true
    }
    const tokens = tokensOf(clause)
    if (tokens.length === 0) continue
    const continuesReader: boolean = coordinated && !hardBreakSeen && previousDescribesReader
    if (clauseDescribesReaderWithGender(clause)) return true
    if (continuesReader && coordinatedClauseAgreesWithReader(clause)) return true
    previousDescribesReader = continuesReader || readerPredicateIn(tokens)
    coordinated = false
    hardBreakSeen = false
  }
  return false
}
