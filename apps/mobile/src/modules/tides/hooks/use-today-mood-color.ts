import { useTranslate } from '../../language'
import { moodColorIdxFromDescriptor, moodLabelFromDescriptor } from './journey-entry-view'
import { MOOD_WORD_COLOR_IDX, MOOD_WORD_KEYS } from '../tides.layout'

type MoodColorIdx = 0 | 1 | 2 | 3 | 4

type UseTodayMoodColorArgs = {
  mood: number | null
  heldDescriptor: string | undefined
  heldMoodSlot: number | null | undefined
}

export const useTodayMoodColor = ({
  mood,
  heldDescriptor,
  heldMoodSlot,
}: UseTodayMoodColorArgs) => {
  const t = useTranslate()

  const moodWords = MOOD_WORD_KEYS.map((key) => t(key))

  if (heldDescriptor !== undefined) {
    const moodWord = moodLabelFromDescriptor(
      heldMoodSlot ?? null,
      heldDescriptor,
      moodWords,
      heldDescriptor,
    )
    const moodColorIdx = moodColorIdxFromDescriptor(heldMoodSlot ?? null, heldDescriptor, moodWords)
    return { moodWords, moodWord, moodColorIdx } as const
  }

  const moodWord = mood !== null ? (moodWords[mood] ?? null) : null
  const moodColorIdx: MoodColorIdx = mood !== null ? (MOOD_WORD_COLOR_IDX[mood] ?? 2) : 2

  return { moodWords, moodWord, moodColorIdx } as const
}
