const WORDS_PER_MINUTE = 200

export const readingMinutes = (body: string): number => {
  const words = body.split(/\s+/).filter((word) => word.length > 0).length
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE))
}
