import { type Models } from '@tides/models'
import type { TranslateFn } from '../../../language'
import { bareMonthKey } from '../../lib/month-key'

export type SentencePart = {
  text: string
  isMoodWord: boolean
}

export type RenderedImpression = {
  parts: readonly SentencePart[]
  sentence: string
  evidence: string
}

const MOOD_WORD_MARK = '\u0001'
const LOCAL_DAY = /^(\d{4})-(\d{2})-(\d{2})$/

type LocalDay = { year: number; monthIndex: number }

const parseLocalDay = (dayKey: string): LocalDay | null => {
  const match = LOCAL_DAY.exec(dayKey)
  if (match === null) return null
  const [, year, month, day] = match
  const monthNumber = Number(month)
  if (monthNumber < 1 || monthNumber > 12) return null
  if (Number.isNaN(Date.UTC(Number(year), monthNumber - 1, Number(day)))) return null
  return { year: Number(year), monthIndex: monthNumber - 1 }
}

const renderEvidence = (
  evidence: Models.AwarenessImpression['evidence'],
  today: string,
  t: TranslateFn,
): string => {
  const since = parseLocalDay(evidence.since)
  const current = parseLocalDay(today)
  if (since === null || current === null) return ''

  const month = t(bareMonthKey(since.monthIndex))
  if (since.year === current.year) return t('awareness.evidence.since', { month })
  return t('awareness.evidence.since.year', { month, year: String(since.year) })
}

const renderSentence = (
  sentence: Models.AwarenessSentence,
  t: TranslateFn,
): readonly SentencePart[] => {
  switch (sentence.template) {
    case 'shift.heavier':
    case 'shift.lighter':
      return [{ text: t(`awareness.${sentence.template}`), isMoodWord: false }]
    case 'theme-shift.more':
    case 'theme-shift.less':
    case 'theme-mood.heavier':
    case 'theme-mood.lighter':
      return [
        {
          text: t(`awareness.${sentence.template}`, {
            theme: t(`awareness.theme.${sentence.theme}`),
          }),
          isMoodWord: false,
        },
      ]
    case 'word-shift.more':
    case 'word-shift.less': {
      const marked = t(`awareness.${sentence.template}`, {
        word: `${MOOD_WORD_MARK}${t(`today.mood.${sentence.wordSlot}`)}${MOOD_WORD_MARK}`,
      })
      return marked
        .split(MOOD_WORD_MARK)
        .map((text, index) => ({ text, isMoodWord: index % 2 === 1 }))
        .filter((part) => part.text.length > 0)
    }
  }
}

export const renderImpression = (
  impression: Models.AwarenessImpression,
  t: TranslateFn,
  today: string,
): RenderedImpression => {
  const parts = renderSentence(impression.sentence, t)
  return {
    parts,
    sentence: parts.map((part) => part.text).join(''),
    evidence: renderEvidence(impression.evidence, today, t),
  }
}
