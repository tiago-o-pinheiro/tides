import { useEffect } from 'react'
import { useHaze } from '../../../../../common/components'
import { subscribeKeptWords, takeKeptWordsAnnouncement } from '../../../../../core/services/cache'
import { useTranslate } from '../../../../language'

export const useKeptWordsHaze = (): void => {
  const haze = useHaze()
  const t = useTranslate()

  useEffect(() => {
    const announce = () => {
      if (!takeKeptWordsAnnouncement()) return
      haze.show({ message: t('entry.kept.haze'), tone: 'whisper', dedupeKey: 'entry.kept.words' })
    }
    announce()
    return subscribeKeptWords(announce)
  }, [haze, t])
}
