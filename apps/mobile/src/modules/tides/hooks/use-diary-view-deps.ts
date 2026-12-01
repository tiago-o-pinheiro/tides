import { useMemo } from 'react'
import { useLanguage, useTranslate } from '../../language'
import { MOOD_WORD_KEYS } from '../tides.layout'
import { type DiaryViewDeps } from './diary-day-view'
import { useLocalDayNow } from './use-local-day-now'

export const useDiaryViewDeps = (): DiaryViewDeps => {
  const t = useTranslate()
  const { language } = useLanguage()
  const now = useLocalDayNow()
  const localisedMoodWords = useMemo(() => MOOD_WORD_KEYS.map((key) => t(key)), [t])
  const moodFallback = t('journey.mood.fallback')
  return useMemo(
    () => ({ t, language, localisedMoodWords, moodFallback, now }),
    [t, language, localisedMoodWords, moodFallback, now],
  )
}
