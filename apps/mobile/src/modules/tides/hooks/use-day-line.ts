import { useEffect } from 'react'
import { useQuery } from '@tides/react-kit'
import { type SupportedLocale } from '@tides/translations'
import { Models } from '@tides/models'
import { useAuth } from '../../../core/services/auth'
import { journeyCache } from '../../../core/services/cache'
import { hasFirstCheckinSaved, markFirstCheckinSaved } from '../../../core/services/prefs'
import { type TranslateFn, useLanguage, useTranslate } from '../../language'
import { quoteForLine } from '../lib/quote-for-line'
import { savedBeforeToday } from '../lib/saved-before-today'
import { selectDayLine, type DayLine } from '../lib/select-day-line'
import { moodEntriesKey } from './journey-list-cache'
import { fetchJourneyFirstPage } from './journey-pages'
import { useLocalDayNow } from './use-local-day-now'
import type { DayLineAction } from '../components/day-line/day-line'

type UseDayLineArgs = {
  held: boolean
  wordChosen: boolean
  safetyConcern: boolean
  termsReadOnly: boolean
  keptThread?: Models.KeptThread | null | undefined
  todayEntryId?: string | undefined
  onDropThread?: (() => Promise<boolean>) | undefined
}

export const DAY_LINE_EMPTY_EVENT_KEY = 'day-line:empty'

const textOf = (
  line: DayLine | null,
  wordChosen: boolean,
  t: TranslateFn,
  language: SupportedLocale,
): string => {
  if (line === null) return ''
  switch (line.kind) {
    case 'first-run':
      return t(wordChosen ? 'today.first-run.unsaved' : 'today.first-run.unsaved.no-word')
    case 'first-day':
      return t('today.line.first-day')
    case 'yesterday':
      return t('today.line.yesterday', { quote: quoteForLine(line.quote, language) })
    case 'kept-today':
      return t('today.line.kept', { thread: line.thread.label })
    case 'open':
      return t('today.line.open', { thread: line.thread.label })
  }
}

const eventKeyOf = (line: DayLine | null, wordChosen: boolean): string => {
  if (line === null) return DAY_LINE_EMPTY_EVENT_KEY
  if (line.kind === 'yesterday') return `day-line:yesterday:${line.entryId}`
  if (line.kind === 'open' || line.kind === 'kept-today') return `day-line:${line.kind}:${line.thread.id}`
  return line.kind === 'first-run' && wordChosen ? 'day-line:first-run:word' : `day-line:${line.kind}`
}

export const useDayLine = ({
  held,
  wordChosen,
  safetyConcern,
  termsReadOnly,
  keptThread,
  todayEntryId,
  onDropThread,
}: UseDayLineArgs) => {
  const t = useTranslate()
  const { language } = useLanguage()
  const { user } = useAuth()
  const userId = user?.id ?? null
  const now = useLocalDayNow()
  const { data } = useQuery<Models.MoodEntry[]>({
    queryKey: userId ? moodEntriesKey(userId) : ['mood-entries', 'none'],
    queryFn: fetchJourneyFirstPage,
    enabled: userId !== null,
  })

  const entries = data ?? journeyCache.read()
  const savedEarlier = savedBeforeToday(entries, now)
  const firstCheckinSaved = savedEarlier || hasFirstCheckinSaved()

  useEffect(() => {
    if (savedEarlier && !hasFirstCheckinSaved()) void markFirstCheckinSaved()
  }, [savedEarlier])

  const line = selectDayLine({
    held,
    safetyConcern,
    termsReadOnly,
    firstCheckinSaved,
    entries,
    now,
    keptThread,
    todayEntryId,
  })

  const action: DayLineAction | undefined = line?.kind === 'open' && onDropThread && !termsReadOnly
    ? {
        label: t('today.line.open.drop'),
        accessibilityLabel: t('today.line.open.drop.a11y', { thread: line.thread.label }),
        onPress: () => { void onDropThread() },
      }
    : undefined

  return {
    text: textOf(line, wordChosen, t, language),
    eventKey: eventKeyOf(line, wordChosen),
    firstCheckinSaved,
    action,
  } as const
}
