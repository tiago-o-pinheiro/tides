import type { RecentReading } from '../../../services/ai/reading/build-reading-prompt'
import { readStoredReading } from '../../../services/ai/reading/compose-reading-body'
import { READING_MINDSET_RECENT_TITLES_MAX } from '../../../services/ai/reading/build-reading-mindset-prompt'
import { isMindsetRow, type PriorReadingRow } from './_reading-history'
import { splitPassageSentences } from './_reading-passages'

export const RECENT_READINGS_MAX = 6
const OPENING_WORDS_MAX = 12

export const openingOf = (text: string): string => {
  const firstSentence = splitPassageSentences(text)[0] ?? ''
  const firstClause = (firstSentence.split(/[:;]/u)[0] ?? '').trim()
  const words = firstClause.split(/\s+/u).filter((word) => word.length > 0)
  return words.length > OPENING_WORDS_MAX ? `${words.slice(0, OPENING_WORDS_MAX).join(' ')}…` : firstClause
}

const isAiReading = (row: PriorReadingRow): boolean => row.source === 'ai' && !isMindsetRow(row)

export const recentReadingsFrom = (rows: readonly PriorReadingRow[]): RecentReading[] =>
  rows
    .filter(isAiReading)
    .slice(0, RECENT_READINGS_MAX)
    .map((row) => {
      const reading = readStoredReading(row.readingJson)
      if (reading === null) return { title: row.title, began: openingOf(row.body) }
      return {
        title: row.title,
        began: openingOf(reading.paragraphs[0] ?? row.body),
        asked: reading.question,
      }
    })

export const recentMindsetTitlesFrom = (rows: readonly PriorReadingRow[]): string[] =>
  rows
    .filter((row) => row.source === 'ai' && isMindsetRow(row))
    .slice(0, READING_MINDSET_RECENT_TITLES_MAX)
    .map((row) => row.title)
