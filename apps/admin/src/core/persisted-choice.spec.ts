import { describe, expect, it } from 'vitest'
import { readChoice, writeChoice } from './persisted-choice'

const memoryStorage = () => {
  const values = new Map<string, string>()
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
  }
}

const throwingStorage = {
  getItem: () => {
    throw new Error('blocked')
  },
  setItem: () => {
    throw new Error('blocked')
  },
}

describe('[persisted choice]', () => {
  it('Given a stored period that is still offered, should restore it', () => {
    const storage = memoryStorage()
    writeChoice(storage, 'tides.admin.period.growth', 90)
    expect(readChoice(storage, 'tides.admin.period.growth', [7, 30, 90, 365], 30)).toBe(90)
  })

  it('Given nothing stored or a value no longer offered, should fall back to the default', () => {
    const storage = memoryStorage()
    expect(readChoice(storage, 'tides.admin.period.growth', [7, 30], 30)).toBe(30)
    writeChoice(storage, 'tides.admin.period.growth', 'all')
    expect(readChoice(storage, 'tides.admin.period.growth', [7, 30], 30)).toBe(30)
  })

  it('Given storage that refuses access, should neither throw nor lose the default', () => {
    expect(() => writeChoice(throwingStorage, 'key', 7)).not.toThrow()
    expect(readChoice(throwingStorage, 'key', [7, 30], 30)).toBe(30)
    expect(readChoice(null, 'key', [7, 30], 7)).toBe(7)
  })
})
