import { type Models } from '@tides/models'
import { type SupportedLocale } from '@tides/translations'
import { type TranslateFn } from '../../language'
import { LABEL_KINDS, type LabelKind } from '../components/day-page/day-labels/lib/label-kinds'
import { labelWordOf } from '../lib/label-word'
import { hasMood } from '../lib/has-mood'
import { formatPageDateLabel } from './journey-date'
import {
  bucketByLocalWeek,
  moodColorIdxFromDescriptor,
  moodLabelFromDescriptor,
  type WeekBucket,
} from './journey-entry-view'
import { civilDateOfKey, dayKeyOfInstant } from './diary-day-key'

export const DIARY_MAX_LABELS = 3
const EXCERPT_MAX_CHARACTERS = 160

export type DiaryDay = {
  id: string
  capturedAt: string
  captureLocalHour: number | null
  dayKey: string
  weekBucket: WeekBucket
  eyebrow: string
  a11yDate: string
  isToday: boolean
  mood: string
  moodIdx: number | null
  excerpt: string | null
  title: string | null
  labels: { labelId: string; word: string; kind: LabelKind }[]
}

export type DiaryViewDeps = {
  t: TranslateFn
  language: SupportedLocale
  localisedMoodWords: readonly string[]
  moodFallback: string
  now: Date
}

const isSameLocalDay = (left: Date, right: Date): boolean =>
  left.getFullYear() === right.getFullYear() &&
  left.getMonth() === right.getMonth() &&
  left.getDate() === right.getDate()

export const excerptOf = (reflection: string): string | null => {
  const flattened = reflection.replace(/\s+/g, ' ').trim()
  return flattened.length > 0 ? flattened.slice(0, EXCERPT_MAX_CHARACTERS) : null
}

const titleOf = (title: string | null): string | null => {
  const trimmed = title?.trim() ?? ''
  return trimmed.length > 0 ? trimmed : null
}

const eyebrowOf = (captured: Date, { t, now }: DiaryViewDeps): { eyebrow: string; isToday: boolean } => {
  const dateLabel = formatPageDateLabel(captured, t, false)
  if (isSameLocalDay(captured, now)) {
    return { eyebrow: `${t('journey.date.today-suffix')} · ${dateLabel}`, isToday: true }
  }
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  if (isSameLocalDay(captured, yesterday)) {
    return { eyebrow: `${t('journey.date.yesterday-suffix')} · ${dateLabel}`, isToday: false }
  }
  return { eyebrow: dateLabel, isToday: false }
}

export const toDiaryDay = (entry: Models.MoodEntry, deps: DiaryViewDeps): DiaryDay => {
  const { t, language, localisedMoodWords, moodFallback, now } = deps
  const persistedDayKey = entry.diaryCard?.localDayKey ?? null
  const captured = persistedDayKey === null ? new Date(entry.capturedAt) : civilDateOfKey(persistedDayKey)
  const moodful = hasMood(entry)
  const card = entry.diaryCard
  const labels = (card?.labels ?? []).flatMap((label) => {
    const word = labelWordOf(label, t, language)
    const kind = LABEL_KINDS.find((candidate) => candidate === label.kind)
    return word === null || kind === undefined ? [] : [{ labelId: label.labelId, word, kind }]
  })
  return {
    id: entry.id,
    capturedAt: entry.capturedAt,
    captureLocalHour: entry.captureLocalHour ?? null,
    dayKey: persistedDayKey ?? dayKeyOfInstant(entry.capturedAt),
    weekBucket: bucketByLocalWeek(captured, now),
    ...eyebrowOf(captured, deps),
    a11yDate: formatPageDateLabel(captured, t, false),
    mood: moodful
      ? moodLabelFromDescriptor(entry.moodSlot, entry.descriptor, localisedMoodWords, moodFallback)
      : '',
    moodIdx: moodful ? moodColorIdxFromDescriptor(entry.moodSlot, entry.descriptor, localisedMoodWords) : null,
    excerpt: excerptOf(entry.reflection),
    title: titleOf(card?.title ?? null),
    labels: labels.slice(0, DIARY_MAX_LABELS),
  }
}
