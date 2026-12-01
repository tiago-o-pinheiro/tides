import { useCallback, useState } from 'react'
import { type Models } from '@tides/models'
import { joinedPageOf } from '../../../lib/same-day-join'

type DreamDraftState = {
  word: number | null
  text: string
}

export type DreamDraft = {
  word: number | null
  text: string
  isDirty: boolean
  isReady: boolean
}

export const useDreamDraft = (existing: Models.DreamEntry | null, carriedText = '') => {
  const [state, setState] = useState<DreamDraftState>({
    word: existing?.moodSlot ?? null,
    text: carriedText === '' ? (existing?.text ?? '') : joinedPageOf(existing?.text ?? '', carriedText).note,
  })
  const setWord = useCallback((word: number) => setState((previous) => ({ ...previous, word })), [])
  const setText = useCallback((text: string) => setState((previous) => ({ ...previous, text })), [])

  const draft: DreamDraft = {
    word: state.word,
    text: state.text,
    isDirty: state.text !== (existing?.text ?? '') || state.word !== (existing?.moodSlot ?? null),
    isReady: state.text.trim().length > 0 && state.word !== null,
  }
  return { draft, setWord, setText } as const
}
