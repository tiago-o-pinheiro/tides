import { describe, expect, it } from 'vitest'
import { pagePosition, pageRangeText } from './page-summary'

describe('[pagination summary]', () => {
  it('Given a full first page, should name the rows shown and where it sits', () => {
    const window = { offset: 0, limit: 50, rowCount: 50, total: 214 }
    expect(pageRangeText(window)).toBe('1 to 50 of 214')
    expect(pagePosition(window)).toEqual({ page: 0, pageCount: 5, hasPrevious: false, hasNext: true })
  })

  it('Given the last, partial page, should stop at the total and offer no next page', () => {
    const window = { offset: 200, limit: 50, rowCount: 14, total: 214 }
    expect(pageRangeText(window)).toBe('201 to 214 of 214')
    expect(pagePosition(window)).toEqual({ page: 4, pageCount: 5, hasPrevious: true, hasNext: false })
  })

  it('Given nothing matches, should still read as one empty page', () => {
    const window = { offset: 0, limit: 50, rowCount: 0, total: 0 }
    expect(pageRangeText(window)).toBe('0 of 0')
    expect(pagePosition(window)).toEqual({ page: 0, pageCount: 1, hasPrevious: false, hasNext: false })
  })

  it('Given thousands of accounts, should group the digits', () => {
    expect(pageRangeText({ offset: 1000, limit: 50, rowCount: 50, total: 1214 })).toBe(
      '1,001 to 1,050 of 1,214',
    )
  })
})
