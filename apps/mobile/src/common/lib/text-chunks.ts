export type TextChunk = {
  text: string
  /** The chunk's character midpoint as a fraction of the whole string. */
  u: number
}

const WORD_BOUNDARY = /(\s+)/

export const chunksOf = (text: string): readonly TextChunk[] => {
  if (text.length === 0) return []

  const pieces = text.split(WORD_BOUNDARY).filter((piece) => piece.length > 0)

  let consumed = 0
  return pieces.map((piece) => {
    const u = (consumed + piece.length / 2) / text.length
    consumed += piece.length
    return { text: piece, u }
  })
}
