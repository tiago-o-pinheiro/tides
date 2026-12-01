// Shared by the two attribution screens on the memory persistence path
// (screen-borrowed-keywords.ts, screen-borrowed-thread.ts). They ask the same
// question of different fields — "did this come out of the entry, or out of the
// memory block we injected above it?" — so they must tokenize the entry, the
// injected phrases, and the candidate the same way. One tokenizer, so a fix to
// one screen's word handling cannot leave the other reading a different text.

const STEM_MIN_LENGTH = 4

const DIACRITICS_RE = /\p{M}/gu
const NON_WORD_RE = /[^\p{L}\p{N}]+/u

// Function words only, unioned across the four locales. They are stripped from
// both sides so that a borrowed phrase cannot rescue itself on an article: with
// them left in, "el trabajo" would read as grounded because the entry also
// contains "el".
export const FUNCTION_WORDS: ReadonlySet<string> = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'been', 'but', 'by', 'for', 'from', 'here', 'his',
  'her', 'in', 'is', 'it', 'its', 'my', 'no', 'not', 'of', 'on', 'or', 'so', 'than', 'that',
  'the', 'their', 'then', 'there', 'these', 'this', 'those', 'to', 'was', 'were', 'with', 'you',
  'your',
  'al', 'algo', 'aquel', 'aquella', 'aquello', 'con', 'de', 'del', 'ese', 'esa', 'eso', 'esta',
  'este', 'esto', 'era', 'eran', 'es', 'la', 'las', 'le', 'les', 'lo', 'los', 'mi', 'mis', 'para',
  'pero', 'por', 'que', 'se', 'ser', 'son', 'su', 'sus', 'tu', 'tus', 'un', 'una', 'unos', 'unas',
  'y', 'ya',
  'aixo', 'allo', 'amb', 'aquest', 'aquesta', 'aquell', 'aquella', 'el', 'els', 'ell', 'hi', 'ho',
  'i', 'meu', 'meva', 'per', 'seu', 'seva', 'teu', 'teva', 'uns', 'unes',
  'ao', 'aos', 'aquele', 'aquela', 'aquilo', 'as', 'da', 'das', 'do', 'dos', 'e', 'em', 'essa',
  'esse', 'isso', 'isto', 'lhe', 'minha', 'na', 'nao', 'nas', 'no', 'nos', 'o', 'os', 'sua',
  'tua', 'um', 'uma', 'umas',
])

export const contentTokens = (
  text: string,
  extraStopWords?: ReadonlySet<string>,
): string[] =>
  text
    .normalize('NFD')
    .replace(DIACRITICS_RE, '')
    .toLowerCase()
    .split(NON_WORD_RE)
    .filter(
      (token) =>
        token.length > 1 &&
        !FUNCTION_WORDS.has(token) &&
        (extraStopWords === undefined || !extraStopWords.has(token)),
    )

const commonPrefixLength = (left: string, right: string): number => {
  const limit = Math.min(left.length, right.length)
  let shared = 0
  while (shared < limit && left[shared] === right[shared]) shared += 1
  return shared
}

// Inflection tolerance without a stemmer: "pintura" reaches "pintando" and
// "pintant", "lijado" reaches "lijadora". Tokens shorter than the stem floor
// must match outright, so "gos" cannot reach "gost" and "dem" cannot reach
// "demissao".
export const sharesStem = (left: string, right: string): boolean =>
  left === right ||
  (left.length >= STEM_MIN_LENGTH &&
    right.length >= STEM_MIN_LENGTH &&
    commonPrefixLength(left, right) >= STEM_MIN_LENGTH)

export const anyShared = (tokens: readonly string[], corpus: readonly string[]): boolean =>
  tokens.some((token) => corpus.some((candidate) => sharesStem(token, candidate)))

export const allShared = (tokens: readonly string[], corpus: readonly string[]): boolean =>
  tokens.every((token) => corpus.some((candidate) => sharesStem(token, candidate)))
