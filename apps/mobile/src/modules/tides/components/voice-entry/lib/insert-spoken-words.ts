export type InsertedWords = { note: string; overflowed: boolean }

export const insertSpokenWords = (note: string, spoken: string, maxLength: number): InsertedWords => {
  const words = spoken.trim()
  if (words.length === 0) return { note, overflowed: false }
  const joiner = note.length === 0 || /\s$/.test(note) ? '' : ' '
  const next = `${note}${joiner}${words}`
  return { note: next, overflowed: next.length > maxLength }
}
