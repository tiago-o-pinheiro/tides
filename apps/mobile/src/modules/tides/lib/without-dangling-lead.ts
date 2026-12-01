import { splitParagraphs } from './paragraphs'

const PARAGRAPH_BREAK = '\n\n'
const QUOTE_OPENERS = /^[«“"]/
const SENTENCE_END = /[.!?…][”»"’')]*\s+/g

const lastCompleteSentenceBeforeLead = (paragraph: string): string => {
  const withoutColon = paragraph.slice(0, -1)
  let boundary = -1
  for (const match of withoutColon.matchAll(SENTENCE_END)) {
    boundary = match.index + match[0].length
  }
  return boundary === -1 ? '' : withoutColon.slice(0, boundary).trim()
}

export const withoutDanglingLead = (body: string): string => {
  const paragraphs = splitParagraphs(body)
  const kept: string[] = []
  for (let index = 0; index < paragraphs.length; index += 1) {
    const paragraph = paragraphs[index] ?? ''
    const next = paragraphs[index + 1]
    const leadsIntoQuote = paragraph.endsWith(':') && next !== undefined && QUOTE_OPENERS.test(next)
    if (!leadsIntoQuote) {
      kept.push(paragraph)
      continue
    }
    const complete = lastCompleteSentenceBeforeLead(paragraph)
    if (complete.length > 0) kept.push(complete)
    index += 1
  }
  return kept.join(PARAGRAPH_BREAK)
}
