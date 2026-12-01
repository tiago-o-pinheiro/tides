import { describe, expect, it } from 'vitest'
import { ESSAY_BUDGET, findEssayBudgetViolations } from './essay-budget'

const sentence = (words: number): string => `${Array.from({ length: words }, () => 'word').join(' ')}.`

const paragraphs = (count: number, words: number): string =>
  Array.from({ length: count }, () => sentence(words)).join('\n\n')

const withinBudget = {
  title: 'Noticing the now',
  body: `Some evenings arrive early.\n\n${paragraphs(4, 60)}`,
}

describe('[findEssayBudgetViolations]', () => {
  it('Given an essay inside every budget, should report nothing', () => {
    expect(findEssayBudgetViolations('en', withinBudget)).toEqual([])
  })

  it('Given a title over the character budget, should say so', () => {
    const title = 'x'.repeat(ESSAY_BUDGET.titleMaxChars + 1)

    expect(findEssayBudgetViolations('en', { ...withinBudget, title })).toEqual([
      expect.stringContaining('title'),
    ])
  })

  it('Given an opening line over the character budget, should say so', () => {
    const body = `${'a'.repeat(ESSAY_BUDGET.openerMaxChars + 1)}.\n\n${paragraphs(4, 60)}`

    expect(findEssayBudgetViolations('en', { ...withinBudget, body })).toEqual([
      expect.stringContaining('opening sentence'),
    ])
  })

  it('Given an opening paragraph of two sentences, should say so', () => {
    const body = `One quiet thing. Then another.\n\n${paragraphs(4, 60)}`

    expect(findEssayBudgetViolations('en', { ...withinBudget, body })).toEqual([
      expect.stringContaining('more than one sentence'),
    ])
  })

  it('Given a body over the hard ceiling in any locale, should say so', () => {
    const body = `Opening line.\n\n${paragraphs(6, 70)}`

    for (const locale of ['en', 'es', 'pt-br'] as const) {
      expect(findEssayBudgetViolations(locale, { ...withinBudget, body })).toEqual(
        expect.arrayContaining([expect.stringContaining('hard ceiling')]),
      )
    }
  })

  it('Given a body between the English target and the ceiling, should refuse English only', () => {
    const body = `Opening line.\n\n${paragraphs(5, 62)}`

    expect(findEssayBudgetViolations('en', { ...withinBudget, body })).toEqual([
      expect.stringContaining('over 300'),
    ])
    expect(findEssayBudgetViolations('es', { ...withinBudget, body })).toEqual([])
  })

  it('Given a short English body, should say it is under the floor and leave other locales alone', () => {
    const body = `Opening line.\n\n${paragraphs(3, 40)}`

    expect(findEssayBudgetViolations('en', { ...withinBudget, body })).toEqual([
      expect.stringContaining('under 220'),
    ])
    expect(findEssayBudgetViolations('pt-br', { ...withinBudget, body })).toEqual([])
  })

  it('Given too few or too many paragraphs after the opener, should say so', () => {
    for (const count of [2, 7]) {
      const body = `Opening line.\n\n${paragraphs(count, 35)}`

      expect(findEssayBudgetViolations('es', { ...withinBudget, body })).toEqual([
        expect.stringContaining('paragraphs after the opener'),
      ])
    }
  })

  it('Given a paragraph over the word budget, should say so', () => {
    const body = `Opening line.\n\n${sentence(71)}\n\n${paragraphs(3, 50)}`

    expect(findEssayBudgetViolations('es', { ...withinBudget, body })).toEqual([
      expect.stringContaining('over 70 words'),
    ])
  })

  it('Given markdown, a list, a link or an emoji, should say so', () => {
    for (const intruder of ['## Heading', '- a list item', 'see https://tides.app', '🌙']) {
      const body = `Opening line.\n\n${paragraphs(3, 50)}\n\n${intruder}`

      expect(findEssayBudgetViolations('es', { ...withinBudget, body }).length).toBeGreaterThan(0)
    }
  })

  it('Given the literal design numbers, should draw each line exactly where the design draws it', () => {
    const body = `Opening line.\n\n${paragraphs(4, 60)}`
    const check = (essay: { title: string; body: string }) =>
      findEssayBudgetViolations('es', essay)

    expect(check({ title: 'x'.repeat(32), body })).toEqual([])
    expect(check({ title: 'x'.repeat(33), body })).not.toEqual([])
    expect(check({ title: 't', body: `${'a'.repeat(59)}.\n\n${paragraphs(4, 60)}` })).toEqual([])
    expect(check({ title: 't', body: `${'a'.repeat(60)}.\n\n${paragraphs(4, 60)}` })).not.toEqual(
      [],
    )
    const words = (count: number) => {
      const remaining = count - 2
      const sizes = Array.from({ length: 5 }, (_, index) =>
        Math.floor(remaining / 5) + (index < remaining % 5 ? 1 : 0),
      )
      return `Opening line.\n\n${sizes.map((size) => sentence(size)).join('\n\n')}`
    }
    expect(check({ title: 't', body: words(330) })).toEqual([])
    expect(check({ title: 't', body: words(335) })).not.toEqual([])
    expect(findEssayBudgetViolations('en', { title: 't', body: words(300) })).toEqual([])
    expect(findEssayBudgetViolations('en', { title: 't', body: words(305) })).not.toEqual([])
    expect(findEssayBudgetViolations('en', { title: 't', body: words(220) })).toEqual([])
    expect(findEssayBudgetViolations('en', { title: 't', body: words(215) })).not.toEqual([])
  })
})
