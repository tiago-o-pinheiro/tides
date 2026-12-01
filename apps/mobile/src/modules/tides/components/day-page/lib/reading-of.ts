import { type Models } from '@tides/models'
import { parseInsight } from '../../../lib/parse-insight'
import { splitParagraphs } from '../../../lib/paragraphs'

export type DayReading = {
  title: string | null
  paragraphs: string[]
  question: string | null
  echo?: Models.InsightReadingEcho
}

const UNTITLED = '—'

const isQuestion = (paragraph: string): boolean => /[?？]\s*$/.test(paragraph)

export const readingOf = (
  insight: Models.InsightItem | null,
  wordsWritten: boolean,
): DayReading | null => {
  const parsed = parseInsight(insight)
  if (!parsed) return null
  const title = parsed.title === UNTITLED ? null : parsed.title
  const structured = insight?.reading?.paragraphs.filter((paragraph) => paragraph.trim().length > 0) ?? []
  if (structured.length > 0) {
    const question = wordsWritten ? (insight?.reading?.question ?? null) : null
    const echo = wordsWritten ? insight?.reading?.echo : null
    return { title, paragraphs: structured, question, ...(echo ? { echo } : {}) }
  }
  const paragraphs = splitParagraphs(parsed.body).filter((paragraph) => paragraph.length > 0)
  const last = paragraphs[paragraphs.length - 1]
  if (!wordsWritten || paragraphs.length < 2 || last === undefined || !isQuestion(last)) {
    return { title, paragraphs, question: null }
  }
  return { title, paragraphs: paragraphs.slice(0, -1), question: last }
}
