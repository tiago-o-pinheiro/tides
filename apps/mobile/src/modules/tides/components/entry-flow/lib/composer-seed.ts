import type { Models } from '@tides/models'
import type { EntryEditDraft } from '../../../../../core/services/cache'
import { momentSlotOf } from './moment-slot'
import { type ResumingThread } from '../../../lib/resuming-thread'

export type ComposerStep = 0 | 1 | 2

export const DIAL_STEP: ComposerStep = 0
export const INTENSITY_STEP: ComposerStep = 1
export const WRITING_STEP: ComposerStep = 2

export type ComposerValues = {
  step: ComposerStep
  mood: number | null
  intensity: number
  note: string
  resuming?: ResumingThread | null
}

export type ComposerSeed = {
  values: ComposerValues
  baseline: ComposerValues
}

const DEFAULT_INTENSITY = 2

type EditBaselineArgs = {
  step: ComposerStep
  fallbackMood: number | null
  moodWords: readonly string[]
}

export const editBaselineOf = (
  existing: Models.MoodEntry,
  { step, fallbackMood, moodWords }: EditBaselineArgs,
): ComposerValues => ({
  step,
  mood: momentSlotOf(existing, moodWords) ?? fallbackMood,
  intensity: existing.intensity - 1,
  note: existing.reflection,
})

type ComposerSeedArgs = {
  existing: Models.MoodEntry | null
  initialMood: number | null
  initialStep: ComposerStep
  moodWords: readonly string[]
  draft: EntryEditDraft | null
  resuming?: ResumingThread | null | undefined
}

const pageOf = ({ step, mood, intensity, note }: EntryEditDraft): ComposerValues => ({ step, mood, intensity, note })

const restoredPageOf = (draft: EntryEditDraft, initialMood: number | null): ComposerValues => {
  const sameMood = initialMood === null || initialMood === draft.mood
  return {
    step: sameMood ? WRITING_STEP : INTENSITY_STEP,
    mood: sameMood ? draft.mood : initialMood,
    intensity: sameMood ? draft.intensity : DEFAULT_INTENSITY,
    note: draft.note,
    ...(draft.resuming !== undefined ? { resuming: draft.resuming } : {}),
  }
}

export const composerSeedOf = ({
  existing,
  initialMood,
  initialStep,
  moodWords,
  draft,
  resuming,
}: ComposerSeedArgs): ComposerSeed => {
  if (existing) {
    const baseline = editBaselineOf(existing, { step: initialStep, fallbackMood: initialMood, moodWords })
    if (!draft) return { values: baseline, baseline }
    return { values: pageOf(draft), baseline }
  }

  const baseline: ComposerValues = {
    step: INTENSITY_STEP,
    mood: initialMood,
    intensity: DEFAULT_INTENSITY,
    note: '',
    ...(resuming ? { resuming } : {}),
  }
  if (!draft) return { values: baseline, baseline }
  return { values: { ...restoredPageOf(draft, initialMood), ...(draft.resuming === undefined && resuming ? { resuming } : {}) }, baseline }
}

type ResumedSeedArgs = {
  entry: Models.MoodEntry
  draft: EntryEditDraft
  initialMood: number | null
  moodWords: readonly string[]
}

export const resumedSeedOf = ({ entry, draft, initialMood, moodWords }: ResumedSeedArgs): ComposerSeed => ({
  values: restoredPageOf(draft, initialMood),
  baseline: editBaselineOf(entry, { step: WRITING_STEP, fallbackMood: initialMood, moodWords }),
})

export const isComposerDirty = (values: ComposerValues, baseline: ComposerValues): boolean =>
  values.mood !== baseline.mood || values.intensity !== baseline.intensity || values.note !== baseline.note

export type ComposerExit = 'close' | 'keep'

type ComposerExitArgs = {
  editing: boolean
  values: ComposerValues
  baseline: ComposerValues
  hasDraft: boolean
}

export const composerExitOf = ({ editing, values, baseline, hasDraft }: ComposerExitArgs): ComposerExit => {
  if (editing) return isComposerDirty(values, baseline) || hasDraft ? 'keep' : 'close'
  return values.note.trim().length > 0 ? 'keep' : 'close'
}
