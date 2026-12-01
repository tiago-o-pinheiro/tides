import { useCallback, useState } from 'react'
import { discardComposerDraft, keepComposerDraft } from '../lib/composer-draft-store'
import { type ComposerValues } from '../lib/composer-seed'
import { type ComposerPage } from './use-composer-values'

type UseComposerDraftArgs = {
  page: ComposerPage
  values: ComposerValues
}

type KeepDraft = (options?: { committing: boolean; submittedDayKey?: string | undefined }) => void

export const useComposerDraft = ({ page, values }: UseComposerDraftArgs) => {
  const { entry, restored, carried } = page
  const [hasDraft, setHasDraft] = useState(restored)
  const [openedAsNewEntry] = useState(entry === null)
  const carriesNewEntryDraft = openedAsNewEntry && entry !== null

  const keep: KeepDraft = (options) => {
    keepComposerDraft({ entry, carriesNewEntryDraft, carried }, values, options)
  }

  const clear = useCallback(() => {
    discardComposerDraft({ entry, carriesNewEntryDraft, carried })
    setHasDraft(false)
  }, [entry, carriesNewEntryDraft, carried])

  return { hasDraft, setHasDraft, keep, clear } as const
}
