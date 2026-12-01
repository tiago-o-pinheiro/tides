import type { Models } from '@tides/models'

export const PAGE_JOIN = '\n\n'

export type JoinedPage = {
  note: string
  broughtFrom: number
}

export type SavedMoment = Pick<Models.MoodEntry, 'reflection' | 'intensity' | 'descriptor' | 'moodSlot'>

export type SaveAttempt = {
  reflection: string
  intensity: number
  descriptor: string
  moodSlot?: number | undefined
}

const wordsOf = (text: string): string => text.split(/\s+/).filter((word) => word.length > 0).join(' ')

export const sameWords = (saved: string, brought: string): boolean => wordsOf(saved) === wordsOf(brought)

const sameMood = (saved: SavedMoment, attempt: SaveAttempt): boolean =>
  attempt.moodSlot !== undefined ? saved.moodSlot === attempt.moodSlot : saved.descriptor === attempt.descriptor

export const isSameSave = (saved: SavedMoment, attempt: SaveAttempt): boolean =>
  sameWords(saved.reflection, attempt.reflection) &&
  saved.intensity === attempt.intensity &&
  sameMood(saved, attempt)

const newWordsStartIn = (saved: string, brought: string): number | null => {
  const savedWords = saved.split(/\s+/).filter((word) => word.length > 0)
  const broughtWords = [...brought.matchAll(/\S+/g)]
  if (savedWords.length === 0 || broughtWords.length <= savedWords.length) return null
  if (!savedWords.every((word, index) => broughtWords[index]?.[0] === word)) return null
  return broughtWords[savedWords.length]?.index ?? null
}

export const joinedPageOf = (saved: string, brought: string): JoinedPage => {
  if (brought.trim().length === 0 || sameWords(saved, brought)) return { note: saved, broughtFrom: saved.length }
  const writtenOnFrom = newWordsStartIn(saved, brought)
  if (writtenOnFrom !== null) return { note: brought, broughtFrom: writtenOnFrom }
  const savedWords = saved.trimEnd()
  if (savedWords.length === 0) return { note: brought, broughtFrom: 0 }
  return { note: `${savedWords}${PAGE_JOIN}${brought}`, broughtFrom: savedWords.length + PAGE_JOIN.length }
}

export const restsOnJoin = (note: string, joined: JoinedPage | null): boolean =>
  joined !== null && note === joined.note

export const wordsBeyondSaved = (saved: string, page: string): string => {
  const joined = joinedPageOf(saved, page)
  return joined.note.slice(joined.broughtFrom)
}
