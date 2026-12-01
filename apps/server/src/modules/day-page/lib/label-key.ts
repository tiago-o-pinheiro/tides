const LEADING_WORDS: ReadonlySet<string> = new Set([
  'a', 'al', 'de', 'del', 'con', 'para', 'en', 'el', 'la', 'los', 'las', 'un', 'una',
  'mi', 'mis', 'nuestro', 'nuestra', 'nuestros', 'nuestras',
  'o', 'as', 'os', 'um', 'uma', 'do', 'da', 'dos', 'das', 'em', 'no', 'na', 'nos', 'nas', 'com',
  'meu', 'minha', 'meus', 'minhas', 'nosso', 'nossa', 'nossos', 'nossas',
  'pra', 'pro', 'pras', 'pros', 'pelo', 'pela', 'pelos', 'pelas', 'ao', 'aos', 'num', 'numa',
  'por', 'sobre', 'desde', 'hacia', 'hasta', 'sin',
  'about', 'from', 'on', 'by',
  'the', 'an', 'my', 'our', 'to', 'at', 'in', 'of', 'with', 'for',
])

export const foldLabelText = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{M}+/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s'-]/gu, ' ')
    .replace(/\s+/gu, ' ')
    .trim()

const isLowercaseWord = (token: string): boolean =>
  token === token.toLowerCase() && token !== token.toUpperCase()

const startsLeadingPhrase = (tokens: readonly string[], index: number): boolean => {
  const token = tokens[index] as string
  if (!LEADING_WORDS.has(foldLabelText(token))) return false
  return isLowercaseWord(token) || isLowercaseWord(tokens[index + 1] as string)
}

export const labelKey = (name: string): string => {
  const tokens = name.trim().split(/\s+/u)
  let first = 0
  while (first < tokens.length - 1 && startsLeadingPhrase(tokens, first)) first += 1
  return foldLabelText(tokens.slice(first).join(' '))
}
