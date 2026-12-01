const HIGHEST_MOOD_SLOT = 4

export type MoodFields = {
  readonly moodSlot: number | null
  readonly descriptor: string
}

export const holdsMoodSlot = (slot: number | null): slot is number =>
  slot !== null && Number.isInteger(slot) && slot >= 0 && slot <= HIGHEST_MOOD_SLOT

export const holdsMoodWord = (descriptor: string): boolean => descriptor.trim().length > 0

export const hasMood = ({ moodSlot, descriptor }: MoodFields): boolean =>
  holdsMoodSlot(moodSlot) || holdsMoodWord(descriptor)
