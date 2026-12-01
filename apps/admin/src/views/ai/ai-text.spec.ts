import { describe, expect, it } from 'vitest'
import { formatShareValue, formatSmallUsd, unpricedNote } from './ai-text'

describe('[AI & cost text]', () => {
  it('Given a share, should keep one decimal only when it has one', () => {
    expect(formatShareValue(2.345)).toBe('2.3')
    expect(formatShareValue(10)).toBe('10')
  })

  it('Given a per-person cost under a cent, should keep two significant digits', () => {
    expect(formatSmallUsd(0.003819)).toBe('$0.0038')
    expect(formatSmallUsd(0.42)).toBe('$0.42')
    expect(formatSmallUsd(0)).toBe('$0')
  })

  it('Given unpriced models, should say their spend is left out', () => {
    expect(unpricedNote([])).toBeNull()
    expect(unpricedNote(['o4-preview'])).toBe('Not priced: o4-preview. Its calls are counted, its spend is left out.')
  })
})
