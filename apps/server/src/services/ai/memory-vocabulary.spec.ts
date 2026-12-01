import { Models } from '@tides/models'
import { describe, expect, it } from 'vitest'
import { MEMORY_THEMES } from './memory-vocabulary'

describe('[memory vocabulary]', () => {
  it('Given the theme list, should be the wire vocabulary held once in the models package', () => {
    expect(MEMORY_THEMES).toBe(Models.MEMORY_THEMES)
  })

  it('Given the wire vocabulary, should hold 22 distinct themes', () => {
    expect(new Set(Models.MEMORY_THEMES).size).toBe(22)
  })

  it('Given a theme, should be recognised; a stranger should not', () => {
    expect(Models.isMemoryTheme('work')).toBe(true)
    expect(Models.isMemoryTheme('nonsense')).toBe(false)
  })
})
