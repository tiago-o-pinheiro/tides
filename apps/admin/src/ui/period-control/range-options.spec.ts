import { describe, expect, it } from 'vitest'
import { rangeOptions, rangeText } from './range-options'

describe('[range options]', () => {
  it('Given the ranges a view offers, should label them in ascending order as given', () => {
    expect(rangeOptions([7, 30, 90, 365]).map((option) => option.label)).toEqual([
      '7 days',
      '30 days',
      '90 days',
      '12 months',
    ])
  })

  it('Given a range, should read it as a stretch of time', () => {
    expect(rangeText(30)).toBe('the past 30 days')
    expect(rangeText(365)).toBe('the past 12 months')
  })
})
