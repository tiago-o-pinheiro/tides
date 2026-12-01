import { describe, expect, it } from 'vitest'
import { Models } from '@tides/models'
import { isLeaningRow, isPatternRow, selectPatternRow, selectPatternRows } from './select-pattern-row'

const insightWithTemplate = (templateId: string | undefined): Models.InsightItem => {
  const base = {
    id: templateId ?? 'no-template',
    userId: 'u1',
    moodEntryId: null,
    cadence: 'daily' as const,
    source: 'canned' as const,
    locale: 'en',
    title: '',
    body: 'a hedged sentence',
    createdAt: '2026-07-12T00:00:00.000Z',
  }
  return templateId !== undefined ? { ...base, contextJson: { templateId } } : base
}

describe('[isPatternRow]', () => {
  it('Given a templateId prefixed pattern-, should return true', () => {
    expect(isPatternRow(insightWithTemplate('pattern-pressure-fall'))).toBe(true)
  })

  it('Given a non-pattern templateId, should return false', () => {
    expect(isPatternRow(insightWithTemplate('current-moon-mood'))).toBe(false)
  })

  it('Given no contextJson, should return false', () => {
    expect(isPatternRow(insightWithTemplate(undefined))).toBe(false)
  })
})

describe('[selectPatternRow]', () => {
  it('Given a list with one pattern row, should return it', () => {
    const pattern = insightWithTemplate('pattern-warmth')
    const rows = [insightWithTemplate('current-moon-mood'), pattern]
    expect(selectPatternRow(rows)).toBe(pattern)
  })

  it('Given a list with multiple pattern rows, should return only the first', () => {
    const first = insightWithTemplate('pattern-warmth')
    const second = insightWithTemplate('pattern-humidity')
    expect(selectPatternRow([first, second])).toBe(first)
  })

  it('Given a list with no pattern rows, should return null', () => {
    const rows = [insightWithTemplate('current-moon-mood'), insightWithTemplate('seasonal-sun-sign')]
    expect(selectPatternRow(rows)).toBe(null)
  })

  it('Given an empty list, should return null', () => {
    expect(selectPatternRow([])).toBe(null)
  })
})

describe('[selectPatternRows]', () => {
  it('keeps up to five pattern rows in server rank order and ignores other insights', () => {
    const patterns = Array.from({ length: 6 }, (_, index) =>
      insightWithTemplate(`pattern-${index}`),
    )
    expect(selectPatternRows([insightWithTemplate('current-moon-mood'), ...patterns])).toEqual(
      patterns.slice(0, 5),
    )
  })

  it('leaves the chapter empty when no pattern qualified', () => {
    expect(selectPatternRows([insightWithTemplate('seasonal-sun-sign')])).toEqual([])
  })
})

describe('[isLeaningRow]', () => {
  it('Given a templateId prefixed leaning-, should return true', () => {
    expect(isLeaningRow(insightWithTemplate('leaning-warmth'))).toBe(true)
  })

  it('Given a pattern templateId, should return false — the two prefixes never overlap', () => {
    expect(isLeaningRow(insightWithTemplate('pattern-warmth'))).toBe(false)
    expect(isPatternRow(insightWithTemplate('leaning-warmth'))).toBe(false)
  })

  it('Given no contextJson, should return false', () => {
    expect(isLeaningRow(insightWithTemplate(undefined))).toBe(false)
  })
})
