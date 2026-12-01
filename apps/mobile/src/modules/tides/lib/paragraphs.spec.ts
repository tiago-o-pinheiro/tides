import { describe, expect, it } from 'vitest'
import { PARAGRAPH_SPLIT, splitParagraphs } from './paragraphs'

describe('[splitParagraphs]', () => {
  it('Given a body with two blank-line-separated paragraphs, should return both trimmed', () => {
    const body = 'Mercury turns back through your chart.\n\nWhat you thought was decided asks to be looked at once more.'
    const result = splitParagraphs(body)
    expect(result).toHaveLength(2)
    expect(result[0]).toBe('Mercury turns back through your chart.')
    expect(result[1]).toBe('What you thought was decided asks to be looked at once more.')
  })

  it('Given a body with no blank lines, should return it as a single paragraph', () => {
    const body = 'The week asks you to stay longer than usual with what you already know.'
    const result = splitParagraphs(body)
    expect(result).toEqual([body])
  })

  it('Given a body that is only whitespace, should return one empty-trimmed paragraph rather than an empty array', () => {
    const result = splitParagraphs('   \n\n   \n  ')
    expect(result).toEqual([''])
  })

  it('Given paragraphs separated by irregular blank-line whitespace, should still split on PARAGRAPH_SPLIT', () => {
    const body = 'First paragraph.\n   \nSecond paragraph.'
    expect(PARAGRAPH_SPLIT.test('\n   \n')).toBe(true)
    const result = splitParagraphs(body)
    expect(result).toEqual(['First paragraph.', 'Second paragraph.'])
  })

  it('Given a body with leading/trailing whitespace around a single paragraph, should trim it', () => {
    const result = splitParagraphs('   The reading opens here.   ')
    expect(result).toEqual(['The reading opens here.'])
  })
})
