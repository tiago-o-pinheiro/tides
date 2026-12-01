import { type TranslationKey } from '@tides/translations'
import { noteCapSignalThreshold } from './note-cap-threshold'

export const APPROACHING_GLYPH = '…'
export const AT_CAP_GLYPH = '… ·'

export type NoteCapReadout = {
  visible: boolean
  glyph: string
  accessibilityKey: TranslationKey | undefined
}

const accessibilityKeyOf = (count: number, limit: number, threshold: number): TranslationKey | undefined => {
  if (count >= limit) return 'entry.note.at-limit'
  if (count >= threshold) return 'entry.note.nearing-limit'
  return undefined
}

export const noteCapReadoutOf = (count: number, limit: number): NoteCapReadout => {
  const threshold = noteCapSignalThreshold(limit)
  return {
    visible: count >= threshold,
    glyph: count === limit ? AT_CAP_GLYPH : APPROACHING_GLYPH,
    accessibilityKey: accessibilityKeyOf(count, limit, threshold),
  }
}
