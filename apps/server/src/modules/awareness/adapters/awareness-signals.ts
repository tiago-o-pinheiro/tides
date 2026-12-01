import { type LabelSignalSpec, type SignalSpec } from '@tides/awareness-engine'

export const CHECK_IN_KIND = 'check-in'

export const MOOD_WEIGHT_SIGNAL: SignalSpec = {
  key: 'mood.weight',
  eventKind: CHECK_IN_KIND,
  measure: 'moodWeight',
  scale: { kind: 'ordinal', min: 0, max: 4 },
  meaningfulDelta: 1,
}

export const MOOD_WORD_LABELS: LabelSignalSpec = {
  key: 'mood.word',
  eventKind: CHECK_IN_KIND,
  labelField: 'mood.word',
}

export const MEMORY_THEME_LABELS: LabelSignalSpec = {
  key: 'memory.theme',
  eventKind: CHECK_IN_KIND,
  labelField: 'memory.theme',
}
