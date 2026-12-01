import { type AwarenessEvent } from '@tides/awareness-engine'
import { MEMORY_THEMES } from '../../../services/ai/memory-vocabulary'
import { hasMood } from '../../mood-entry/use-cases/_has-mood'
import { moodSlotFromDescriptor } from '../../mood-entry/use-cases/_mood-slot-from-descriptor'
import { type AwarenessSourceRow } from '../types/awareness-source-row.types'
import { CHECK_IN_KIND, MEMORY_THEME_LABELS, MOOD_WORD_LABELS } from './awareness-signals'

const KNOWN_THEMES: ReadonlySet<string> = new Set(MEMORY_THEMES)

const normalizeWord = (word: string): string => word.trim().toLowerCase()

const readStrings = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string').map(normalizeWord) : []

const readThemes = (value: unknown): string[] => readStrings(value).filter((theme) => KNOWN_THEMES.has(theme))

const MOOD_SLOT_MAX = 4

const isDialSlot = (slot: number | null): slot is number =>
  slot !== null && Number.isInteger(slot) && slot >= 0 && slot <= MOOD_SLOT_MAX

const dialSlotOf = (row: Pick<AwarenessSourceRow, 'moodSlot' | 'descriptor'>): number | null => {
  const slot = isDialSlot(row.moodSlot) ? row.moodSlot : moodSlotFromDescriptor(normalizeWord(row.descriptor))
  return isDialSlot(slot) ? slot : null
}

const moodWordLabels = (row: AwarenessSourceRow): string[] => {
  const slot = dialSlotOf(row)
  return slot === null ? [] : [String(slot)]
}

const toAwarenessEvent = (row: AwarenessSourceRow): AwarenessEvent => {
  return {
    id: row.id,
    at: row.capturedAt.toISOString(),
    kind: CHECK_IN_KIND,
    ...(row.localDayKey !== null ? { localDay: row.localDayKey } : {}),
    measures: {
      ...(row.moodSlot !== null ? { moodWeight: row.moodSlot } : {}),
    },
    labels: {
      ...(hasMood(row) ? { [MOOD_WORD_LABELS.labelField]: moodWordLabels(row) } : {}),
      ...(row.memoryFact !== null
        ? { [MEMORY_THEME_LABELS.labelField]: readThemes(row.memoryFact.themes) }
        : {}),
    },
  }
}

export const toAwarenessEvents = (rows: readonly AwarenessSourceRow[]): AwarenessEvent[] =>
  rows.filter((row) => !row.safetyFlag).map(toAwarenessEvent)
