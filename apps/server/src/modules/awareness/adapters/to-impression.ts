import { dayKeyToEpochDay, epochDayToDayKey, type Hypothesis, type Surfaced } from '@tides/awareness-engine'
import { Models } from '@tides/models'
import { MEMORY_THEME_LABELS, MOOD_WEIGHT_SIGNAL, MOOD_WORD_LABELS } from './awareness-signals'

export type ImpressionDraft = Omit<Models.AwarenessImpression, 'evidence'> & {
  readonly evidenceEntryIds: readonly string[]
  readonly evidenceDays: readonly string[]
}

const EVENT_PREFIX = 'event:'
const DAY_PREFIX = 'day:'
const DAY_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const THEME_MOOD_TEST_PREFIX = `label:${MEMORY_THEME_LABELS.key}:`
const THEME_MOOD_TEST_SUFFIX = `:${MOOD_WEIGHT_SIGNAL.key}`
const WITH_LABEL = 'with'

const WORD_SLOT_LABELS: readonly string[] = ['0', '1', '2', '3', '4']

const wordSlotOf = (label: string | undefined): 0 | 1 | 2 | 3 | 4 | null => {
  if (label === undefined) return null
  const slot = WORD_SLOT_LABELS.indexOf(label)
  return slot === 0 || slot === 1 || slot === 2 || slot === 3 || slot === 4 ? slot : null
}

const shiftSentence = (hypothesis: Hypothesis): Models.AwarenessSentence | null => {
  if (hypothesis.params.signal !== MOOD_WEIGHT_SIGNAL.key) return null
  if (hypothesis.key.endsWith(':higher')) return { template: 'shift.heavier' }
  if (hypothesis.key.endsWith(':lower')) return { template: 'shift.lighter' }
  return null
}

const labelShiftSentence = (hypothesis: Hypothesis): Models.AwarenessSentence | null => {
  const direction = hypothesis.key.endsWith(':more') ? 'more' : hypothesis.key.endsWith(':less') ? 'less' : null
  if (direction === null) return null
  const { signal, label } = hypothesis.params
  if (signal === MEMORY_THEME_LABELS.key && label !== undefined && Models.isMemoryTheme(label)) {
    return { template: `theme-shift.${direction}`, theme: label }
  }
  if (signal === MOOD_WORD_LABELS.key) {
    const wordSlot = wordSlotOf(label)
    if (wordSlot !== null) return { template: `word-shift.${direction}`, wordSlot }
  }
  return null
}

const associationSentence = (hypothesis: Hypothesis): Models.AwarenessSentence | null => {
  const { test, focusLabel } = hypothesis.params
  if (test === undefined || focusLabel !== WITH_LABEL) return null
  if (!test.startsWith(THEME_MOOD_TEST_PREFIX) || !test.endsWith(THEME_MOOD_TEST_SUFFIX)) return null
  const theme = test.slice(THEME_MOOD_TEST_PREFIX.length, test.length - THEME_MOOD_TEST_SUFFIX.length)
  if (!Models.isMemoryTheme(theme)) return null
  if (hypothesis.key.endsWith(':higher')) return { template: 'theme-mood.heavier', theme }
  if (hypothesis.key.endsWith(':lower')) return { template: 'theme-mood.lighter', theme }
  return null
}

const sentenceOf = (hypothesis: Hypothesis): Models.AwarenessSentence | null => {
  switch (hypothesis.kind) {
    case 'shift':
      return shiftSentence(hypothesis)
    case 'label-shift':
      return labelShiftSentence(hypothesis)
    case 'association':
      return associationSentence(hypothesis)
  }
}

const evidenceEntryIdsOf = (hypothesis: Hypothesis): string[] => {
  const ids = new Set<string>()
  for (const item of hypothesis.evidence) {
    if (item.id.startsWith(EVENT_PREFIX)) ids.add(item.id.slice(EVENT_PREFIX.length))
  }
  return [...ids]
}

const isRealDayKey = (day: string): boolean =>
  DAY_KEY_PATTERN.test(day) && epochDayToDayKey(dayKeyToEpochDay(day)) === day

const evidenceDaysOf = (hypothesis: Hypothesis): string[] => {
  const days = new Set<string>()
  for (const item of hypothesis.evidence) {
    if (!item.id.startsWith(DAY_PREFIX)) continue
    const day = item.id.slice(DAY_PREFIX.length)
    if (isRealDayKey(day)) days.add(day)
  }
  return [...days]
}

export const toImpression = ({ hypothesis, state }: Surfaced): ImpressionDraft | null => {
  const sentence = sentenceOf(hypothesis)
  if (sentence === null) return null
  return {
    key: hypothesis.key,
    sentence,
    state,
    group: hypothesis.kind === 'association' ? 'holding' : 'shifting',
    evidenceEntryIds: evidenceEntryIdsOf(hypothesis),
    evidenceDays: evidenceDaysOf(hypothesis),
  }
}
