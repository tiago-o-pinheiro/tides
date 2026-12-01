const TERMINATORS = new Set(['.', '!', '?', '…'])

const TRAILING_CLOSERS = new Set(['»', '”', '’', '"', "'", ')', ']', '›'])

const SENTENCE_OPENER = /[\p{Lu}\p{Nd}¿¡«“"([]/u

const NON_TERMINAL_ABBREVIATIONS = new Set([
  'approx',
  'aprox',
  'art',
  'av',
  'cap',
  'cf',
  'dr',
  'dra',
  'dña',
  'ej',
  'etc',
  'ex',
  'fig',
  'mr',
  'mrs',
  'ms',
  'núm',
  'obs',
  'pàg',
  'pàgs',
  'pág',
  'págs',
  'prof',
  'profa',
  'sr',
  'sra',
  'srta',
  'st',
  'séc',
  'ud',
  'uds',
  'vol',
  'vs',
])

const endsInInitialOrAbbreviation = (prefix: string): boolean => {
  const word = /(\p{L}+)$/u.exec(prefix)?.[1]
  if (word === undefined) return false
  const isSingleLetterInitial = word.length === 1
  return isSingleLetterInitial || NON_TERMINAL_ABBREVIATIONS.has(word.toLowerCase())
}

/**
 * The body is authored as one flowing piece of 90–160 words, so its first
 * paragraph is the whole reading. Bounding the lead at its first sentence here,
 * rather than with a line clamp, is what keeps `read it whole` true.
 */
export const firstSentence = (body: string): string => {
  const text = body.trim()

  for (let index = 0; index < text.length; index += 1) {
    if (!TERMINATORS.has(text[index]!)) continue

    let end = index + 1
    while (end < text.length && TERMINATORS.has(text[end]!)) end += 1
    while (end < text.length && TRAILING_CLOSERS.has(text[end]!)) end += 1
    if (end >= text.length) return text

    if (!/\s/u.test(text[end]!)) continue

    let opener = end
    while (opener < text.length && /\s/u.test(text[opener]!)) opener += 1
    if (opener >= text.length) return text
    if (!SENTENCE_OPENER.test(text[opener]!)) continue

    if (endsInInitialOrAbbreviation(text.slice(0, index))) continue

    return text.slice(0, end)
  }

  return text
}
