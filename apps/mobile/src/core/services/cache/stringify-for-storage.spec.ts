import { describe, expect, it } from 'vitest'
import { stringifyForStorage } from './stringify-for-storage'

describe('[stringifyForStorage]', () => {
  it('Given an entry with a capture hour, should drop it and keep every other field', () => {
    expect(JSON.parse(stringifyForStorage({ id: 'e1', reflection: 'x', captureLocalHour: 22 }))).toEqual({ id: 'e1', reflection: 'x' })
  })

  it('Given the hour nested in lists, drafts and thread selections, should drop it at any depth', () => {
    const stored = stringifyForStorage({
      data: [{ id: 'a', captureLocalHour: 3 }],
      drafts: { 'entry-1': { entry: { id: 'b', captureLocalHour: 0 } } },
      selection: { sourceEntry: { id: 'c', captureLocalHour: 23 } },
    })

    expect(stored).not.toContain('captureLocalHour')
    expect(stored).toContain('"id":"c"')
  })

  it('Given a value without the hour, should serialize exactly as JSON.stringify does', () => {
    const value = { a: [1, 2, { b: null }], c: 'text' }

    expect(stringifyForStorage(value)).toBe(JSON.stringify(value))
  })
})
