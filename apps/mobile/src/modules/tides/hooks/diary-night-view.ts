import { type Models } from '@tides/models'
import { type TranslateFn } from '../../language'
import { civilDateOfKey, nightBeforeKey } from './diary-day-key'
import { formatPageDateLabel, weekdayLongKey } from './journey-date'
import { bucketByLocalWeek, moodLabelFromDescriptor, type WeekBucket } from './journey-entry-view'
import { isPendingDreamId } from './dream-list-cache'

export type DiaryNight = {
  dayKey: string
  weekBucket: WeekBucket
  kind: 'dream' | 'door'
  dreamId: string | null
  pending: boolean
  eyebrow: string
  word: string
  text: string
  a11yLabel: string
}

type DiaryNightDeps = {
  t: TranslateFn
  localisedMoodWords: readonly string[]
  moodFallback: string
  todayKey: string
  now: Date
}

const eyebrowOf = (dayKey: string, { t, todayKey }: DiaryNightDeps): string =>
  dayKey === todayKey
    ? t('journey.night.last')
    : t('journey.night.eyebrow', { weekday: t(weekdayLongKey(nightBeforeKey(dayKey).getDay())) })

export const toDreamNight = (dream: Models.DreamEntry, deps: DiaryNightDeps): DiaryNight => {
  const { t, localisedMoodWords, moodFallback } = deps
  const date = formatPageDateLabel(nightBeforeKey(dream.localDayKey), t, false)
  return {
    dayKey: dream.localDayKey,
    weekBucket: bucketByLocalWeek(civilDateOfKey(dream.localDayKey), deps.now),
    kind: 'dream',
    dreamId: dream.id,
    pending: isPendingDreamId(dream.id),
    eyebrow: eyebrowOf(dream.localDayKey, deps),
    word: moodLabelFromDescriptor(dream.moodSlot, dream.descriptor, localisedMoodWords, moodFallback),
    text: dream.text.replace(/\s+/g, ' ').trim(),
    a11yLabel: t('journey.night.open.a11y', { date }),
  }
}

export const toDoorNight = (dayKey: string, deps: DiaryNightDeps): DiaryNight => {
  const date = formatPageDateLabel(nightBeforeKey(dayKey), deps.t, false)
  return {
    dayKey,
    weekBucket: bucketByLocalWeek(civilDateOfKey(dayKey), deps.now),
    kind: 'door',
    dreamId: null,
    pending: false,
    eyebrow: eyebrowOf(dayKey, deps),
    word: '',
    text: '',
    a11yLabel: deps.t('journey.night.door.a11y', { date }),
  }
}
