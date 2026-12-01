/**
 * OpenAI's moderation guidance recommends inputs under 2,000 characters for accuracy:
 * one self-harm sentence inside a long, otherwise ordinary reflection can score lower
 * than the same sentence alone. A longer text is screened as several inputs of one
 * request, each cut where a sentence or at least a word ends.
 */
export const MODERATION_CHUNK_MAX_LENGTH = 2000

const SENTENCE_ENDINGS = new Set(['.', '!', '?', '…'])

const isWhitespace = (char: string): boolean => /\s/.test(char)

const isHighSurrogate = (code: number): boolean => code >= 0xd800 && code <= 0xdbff

const lastBoundary = (window: string, endsHere: (index: number) => boolean): number => {
  for (let index = window.length - 1; index > 0; index -= 1) {
    if (endsHere(index)) return index + 1
  }
  return 0
}

const chunkEnd = (text: string): number => {
  const window = text.slice(0, MODERATION_CHUNK_MAX_LENGTH)
  const earliestUsefulCut = MODERATION_CHUNK_MAX_LENGTH / 2
  const sentenceEnd = lastBoundary(
    window,
    (index) => isWhitespace(window.charAt(index)) && SENTENCE_ENDINGS.has(window.charAt(index - 1)),
  )
  if (sentenceEnd > earliestUsefulCut) return sentenceEnd
  const wordEnd = lastBoundary(window, (index) => isWhitespace(window.charAt(index)))
  if (wordEnd > earliestUsefulCut) return wordEnd
  return isHighSurrogate(text.charCodeAt(MODERATION_CHUNK_MAX_LENGTH - 1))
    ? MODERATION_CHUNK_MAX_LENGTH - 1
    : MODERATION_CHUNK_MAX_LENGTH
}

export const moderationChunks = (text: string): string[] => {
  const chunks: string[] = []
  let rest = text
  while (rest.length > MODERATION_CHUNK_MAX_LENGTH) {
    const end = chunkEnd(rest)
    chunks.push(rest.slice(0, end))
    rest = rest.slice(end)
  }
  chunks.push(rest)
  return chunks
}
