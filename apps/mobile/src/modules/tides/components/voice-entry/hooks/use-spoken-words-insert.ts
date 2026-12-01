import { useEffect, useRef, useState } from 'react'
import { REFLECTION_MAX_LENGTH } from '@tides/models'
import type { VoiceSessionState } from '../../../../voice'
import { insertSpokenWords } from '../lib/insert-spoken-words'

type UseSpokenWordsInsertArgs = {
  state: VoiceSessionState
  note: string
  onChangeNote: (note: string) => void
  onNothingHeard: () => void
}

export const useSpokenWordsInsert = ({ state, note, onChangeNote, onNothingHeard }: UseSpokenWordsInsertArgs): boolean => {
  const [overflowed, setOverflowed] = useState(false)
  const noteRef = useRef(note)
  noteRef.current = note
  const handledSession = useRef<number | null>(null)

  useEffect(() => {
    if (state.status === 'listening') setOverflowed(false)
    if (state.status !== 'done' || handledSession.current === state.session) return
    if (state.text.trim().length === 0) {
      handledSession.current = state.session
      onNothingHeard()
      return
    }
    handledSession.current = state.session
    const inserted = insertSpokenWords(noteRef.current, state.text, REFLECTION_MAX_LENGTH)
    if (inserted.note !== noteRef.current) onChangeNote(inserted.note)
    setOverflowed(inserted.overflowed)
  }, [state, onChangeNote, onNothingHeard])

  return overflowed
}
