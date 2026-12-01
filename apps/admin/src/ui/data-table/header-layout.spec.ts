import { describe, expect, it } from 'vitest'
import { headerLayout } from './header-layout'

describe('[data table header layout]', () => {
  it('Given no grouped columns, should keep a single header row', () => {
    const layout = headerLayout([{ key: 'email' }, { key: 'joined' }])
    expect(layout.hasGroups).toBe(false)
    expect(layout.top.map((cell) => cell.kind)).toEqual(['column', 'column'])
    expect(layout.grouped).toEqual([])
  })

  it('Given neighbouring columns in one group, should span the group over both and list them below', () => {
    const layout = headerLayout([
      { key: 'email' },
      { key: 'recent', group: 'Check-ins' },
      { key: 'all-time', group: 'Check-ins' },
      { key: 'language' },
    ])
    expect(layout.hasGroups).toBe(true)
    expect(layout.top).toEqual([
      { kind: 'column', column: { key: 'email' } },
      { kind: 'group', label: 'Check-ins', span: 2, key: 'group-recent' },
      { kind: 'column', column: { key: 'language' } },
    ])
    expect(layout.grouped.map((column) => column.key)).toEqual(['recent', 'all-time'])
  })

  it('Given the same group label split by another column, should open a second group cell', () => {
    const layout = headerLayout([
      { key: 'a', group: 'G' },
      { key: 'b' },
      { key: 'c', group: 'G' },
    ])
    expect(layout.top.filter((cell) => cell.kind === 'group')).toHaveLength(2)
  })
})
