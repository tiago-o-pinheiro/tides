import { describe, expect, it } from 'vitest'
import { VIEW_GROUPS, VIEW_KEYS, VIEWS, canonicalPathFor, isPlainLeftClick, viewForPath } from './views'

const plainClick = {
  button: 0,
  metaKey: false,
  ctrlKey: false,
  shiftKey: false,
  altKey: false,
  defaultPrevented: false,
}

describe('[views routing]', () => {
  it('Given each view path, should resolve back to its own view', () => {
    VIEW_KEYS.forEach((key) => expect(viewForPath(VIEWS[key].path)).toBe(key))
  })

  it('Given a trailing slash or mixed case, should still resolve the view', () => {
    expect(viewForPath('/users/')).toBe('users')
    expect(viewForPath('/Mood-Sky')).toBe('mood-sky')
  })

  it('Given the root or an unknown path, should resolve no view and canonicalise to overview', () => {
    expect(viewForPath('/')).toBeNull()
    expect(viewForPath('/dashboard')).toBeNull()
    expect(canonicalPathFor('/')).toBe('/overview')
    expect(canonicalPathFor('/dashboard')).toBe('/overview')
  })

  it('Given a known path written loosely, should canonicalise it to the exact view path', () => {
    expect(canonicalPathFor('/users/')).toBe('/users')
    expect(canonicalPathFor('/flags')).toBe('/flags')
  })

  it('Given the rail groups, should list every view exactly once in the designed order', () => {
    const grouped = VIEW_GROUPS.flatMap((group) => group.views)
    expect(grouped).toEqual([...VIEW_KEYS])
    expect(VIEW_GROUPS.map((group) => group.label)).toEqual([null, 'People', 'Product', 'Records'])
  })

  it('Given a modified or non-primary click, should leave it to the browser', () => {
    expect(isPlainLeftClick(plainClick)).toBe(true)
    expect(isPlainLeftClick({ ...plainClick, metaKey: true })).toBe(false)
    expect(isPlainLeftClick({ ...plainClick, ctrlKey: true })).toBe(false)
    expect(isPlainLeftClick({ ...plainClick, shiftKey: true })).toBe(false)
    expect(isPlainLeftClick({ ...plainClick, button: 1 })).toBe(false)
    expect(isPlainLeftClick({ ...plainClick, defaultPrevented: true })).toBe(false)
  })
})
