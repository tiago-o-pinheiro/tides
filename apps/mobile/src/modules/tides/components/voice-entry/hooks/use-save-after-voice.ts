import { useEffect, useState } from 'react'
import type { VoiceStatus } from '../../../../voice'

type UseSaveAfterVoiceArgs = {
  status: VoiceStatus | null
  overflowed: boolean
  stopListening: () => void
  commit: () => void
}

export const useSaveAfterVoice = ({ status, overflowed, stopListening, commit }: UseSaveAfterVoiceArgs) => {
  const [waiting, setWaiting] = useState(false)
  const [wordsLanded, setWordsLanded] = useState(false)
  const voiceBusy = status === 'listening' || status === 'transcribing'

  useEffect(() => {
    if (!waiting || voiceBusy) return
    setWaiting(false)
    // The spoken words and their overflow reach the composer in this same effects pass, so the commit waits one render to read them.
    if (status === 'done') setWordsLanded(true)
  }, [waiting, voiceBusy, status])

  useEffect(() => {
    if (!wordsLanded) return
    setWordsLanded(false)
    if (overflowed) return
    commit()
  }, [wordsLanded, overflowed, commit])

  const save = () => {
    if (waiting) return
    if (!voiceBusy) {
      commit()
      return
    }
    if (status === 'listening') stopListening()
    setWaiting(true)
  }

  return { save, waiting } as const
}
