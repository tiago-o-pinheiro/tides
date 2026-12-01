import { describe, expect, it } from 'vitest'
import { columnClass } from './column-class'

const column = { key: 'value', header: 'Value', render: () => null }

describe('[column class]', () => {
  it('Given a plain column, should carry only the base class', () => {
    expect(columnClass('data-table__cell', column)).toBe('data-table__cell')
  })

  it('Given an end-aligned column with its own class, should add both', () => {
    expect(columnClass('data-table__header', { ...column, align: 'end' as const, className: 'flag-value' })).toBe(
      'data-table__header data-table__cell--end flag-value',
    )
  })
})
