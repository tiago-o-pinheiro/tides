import { useCallback, useState } from 'react'
import type { Models } from '@tides/models'
import { readComposerDraft, readTodaysKeptPage } from '../lib/composer-draft-store'
import {
  composerSeedOf,
  editBaselineOf,
  resumedSeedOf,
  WRITING_STEP,
  type ComposerSeed,
  type ComposerStep,
  type ComposerValues,
} from '../lib/composer-seed'
import { joinedPageOf, type JoinedPage } from '../../../lib/same-day-join'
import { type ResumingThread } from '../../../lib/resuming-thread'

type UseComposerValuesArgs = {
  existing: Models.MoodEntry | null
  initialMood: number | null
  initialStep: ComposerStep
  moodWords: readonly string[]
  joined: JoinedPage | null
  resuming?: ResumingThread | null | undefined
}

export type ComposerPage = {
  entry: Models.MoodEntry | null
  baseline: ComposerValues
  restored: boolean
  joined: JoinedPage | null
  carried: readonly string[]
}

type SameDayJoin = Omit<ComposerPage, 'restored' | 'carried'>

type ComposerState = {
  values: ComposerValues
  join: SameDayJoin | null
}

type ComposerOpening = {
  entry: Models.MoodEntry | null
  seed: ComposerSeed
  restored: boolean
  carried: readonly string[]
}

const NOTHING_CARRIED: readonly string[] = []

const openingOf = ({ existing, initialMood, initialStep, moodWords, resuming }: Omit<UseComposerValuesArgs, 'joined'>): ComposerOpening => {
  const draft = readComposerDraft(existing?.id ?? null)
  const resumed = existing === null && draft === null ? readTodaysKeptPage(new Date()) : null
  if (resumed) {
    return {
      entry: resumed.entry,
      seed: resumedSeedOf({ entry: resumed.entry, draft: resumed.draft, initialMood, moodWords }),
      restored: true,
      carried: resumed.draft.carried ?? NOTHING_CARRIED,
    }
  }
  return {
    entry: existing,
    seed: composerSeedOf({ existing, initialMood, initialStep, moodWords, draft, resuming }),
    restored: draft !== null,
    carried: draft?.carried ?? NOTHING_CARRIED,
  }
}

export const useComposerValues = ({ existing, initialMood, initialStep, moodWords, joined, resuming }: UseComposerValuesArgs) => {
  const [opening] = useState(() => openingOf({ existing, initialMood, initialStep, moodWords, resuming }))
  const [state, setState] = useState<ComposerState>({ values: opening.seed.values, join: null })

  const update = useCallback((patch: Partial<ComposerValues>) => {
    setState((current) => ({ ...current, values: { ...current.values, ...patch } }))
  }, [])

  const joinSameDay = (entry: Models.MoodEntry) => {
    setState((current) => {
      const joinedPage = joinedPageOf(entry.reflection, current.values.note)
      return {
        values: { ...current.values, step: WRITING_STEP, note: joinedPage.note, resuming: null },
        join: {
          entry,
          baseline: editBaselineOf(entry, { step: WRITING_STEP, fallbackMood: current.values.mood, moodWords }),
          joined: joinedPage,
        },
      }
    })
  }

  const openedOn = opening.entry
  const page: ComposerPage = state.join
    ? { ...state.join, restored: opening.restored, carried: opening.carried }
    : {
        entry: openedOn === null ? null : existing?.id === openedOn.id ? existing : openedOn,
        baseline: opening.seed.baseline,
        restored: opening.restored,
        joined,
        carried: opening.carried,
      }

  return { values: state.values, update, page, joinSameDay } as const
}
