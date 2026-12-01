import { describe, expect, it } from 'vitest'
import { labelNameOf } from './label-name'

describe('[labelNameOf]', () => {
  it('Given a theme with a translation, should name it in the locale', () => {
    expect(labelNameOf({ kind: 'theme', key: 'conflict', display: null }, 'es')).toBe('los conflictos')
    expect(labelNameOf({ kind: 'theme', key: 'conflict', display: null }, 'en')).toBe('conflicts')
  })

  it('Given a theme with no translation, should name nothing', () => {
    expect(labelNameOf({ kind: 'theme', key: 'nonsense', display: null }, 'en')).toBeNull()
  })

  it('Given a person or place, should use its trimmed display name and ignore a blank one', () => {
    expect(labelNameOf({ kind: 'person', key: 'marta', display: ' Marta ' }, 'es')).toBe('Marta')
    expect(labelNameOf({ kind: 'place', key: 'x', display: '  ' }, 'es')).toBeNull()
    expect(labelNameOf({ kind: 'place', key: 'x', display: null }, 'es')).toBeNull()
  })
})
