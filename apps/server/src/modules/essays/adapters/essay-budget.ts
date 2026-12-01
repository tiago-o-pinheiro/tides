import { type EssayLocale } from '@tides/models'
import type { Essay } from '../schemas/essays.schema'

export const ESSAY_BUDGET = {
  titleMaxChars: 32,
  openerMaxChars: 60,
  bodyWordsMin: 220,
  bodyWordsTarget: 300,
  bodyWordsHardMax: 330,
  afterOpenerParagraphsMin: 3,
  afterOpenerParagraphsMax: 6,
  paragraphMaxWords: 70,
} as const

const PARAGRAPH_SPLIT = /\n\s*\n/
const SENTENCE_BREAK = /[.!?…]["'”’»)]*\s+\S/
const MARKDOWN_LINE = /^\s*(#|[-*+>]\s|\d+[.)]\s)/m
const MARKDOWN_INLINE = /(\]\(|`|\*\*|__|https?:\/\/)/
const PICTOGRAPH = /\p{Extended_Pictographic}/u

const wordsOf = (text: string): number => text.split(/\s+/).filter((word) => word !== '').length

const paragraphsOf = (body: string): string[] =>
  body
    .split(PARAGRAPH_SPLIT)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph !== '')

export const findEssayBudgetViolations = (
  locale: EssayLocale,
  essay: Pick<Essay, 'title' | 'body'>,
): string[] => {
  const violations: string[] = []
  const budget = ESSAY_BUDGET
  const [opener = '', ...rest] = paragraphsOf(essay.body)
  const bodyWords = wordsOf(essay.body)

  if (essay.title.length > budget.titleMaxChars) {
    violations.push(`title is ${essay.title.length} characters, over ${budget.titleMaxChars}`)
  }
  if (opener.length > budget.openerMaxChars) {
    violations.push(`opening sentence is ${opener.length} characters, over ${budget.openerMaxChars}`)
  }
  if (SENTENCE_BREAK.test(opener)) violations.push('opening paragraph is more than one sentence')
  if (bodyWords > budget.bodyWordsHardMax) {
    violations.push(`body is ${bodyWords} words, over the hard ceiling ${budget.bodyWordsHardMax}`)
  }
  if (locale === 'en' && bodyWords > budget.bodyWordsTarget) {
    violations.push(`body is ${bodyWords} words, over ${budget.bodyWordsTarget}`)
  }
  if (locale === 'en' && bodyWords < budget.bodyWordsMin) {
    violations.push(`body is ${bodyWords} words, under ${budget.bodyWordsMin}`)
  }
  if (rest.length < budget.afterOpenerParagraphsMin || rest.length > budget.afterOpenerParagraphsMax) {
    violations.push(
      `${rest.length} paragraphs after the opener, outside ${budget.afterOpenerParagraphsMin}-${budget.afterOpenerParagraphsMax}`,
    )
  }
  const longParagraphs = rest.filter((paragraph) => wordsOf(paragraph) > budget.paragraphMaxWords)
  if (longParagraphs.length > 0) {
    violations.push(`${longParagraphs.length} paragraph(s) over ${budget.paragraphMaxWords} words`)
  }
  if (MARKDOWN_LINE.test(essay.body) || MARKDOWN_INLINE.test(essay.body)) {
    violations.push('body carries markdown, a list, or a link')
  }
  if (PICTOGRAPH.test(essay.title) || PICTOGRAPH.test(essay.body)) {
    violations.push('text carries an emoji')
  }
  return violations
}
