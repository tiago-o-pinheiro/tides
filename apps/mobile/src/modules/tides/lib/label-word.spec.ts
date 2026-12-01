import { describe, expect, it } from 'vitest'
import { labelWordOf } from './label-word'

const translate = (key: string) => `t:${key}`

describe('[labelWordOf]', () => {
  it('Given a theme with a string in the locale, should translate its key', () => {
    expect(labelWordOf({ kind: 'theme', key: 'work', display: null }, translate, 'es')).toBe('t:label.theme.work')
  })

  it('Given a theme key with no string, should hide it', () => {
    expect(labelWordOf({ kind: 'theme', key: 'nothing-here', display: null }, translate, 'en')).toBeNull()
  })

  it('Given a person or place, should return the display form as stored', () => {
    expect(labelWordOf({ kind: 'person', key: 'el prat', display: 'El Prat' }, translate, 'pt-br')).toBe('El Prat')
  })

  it('Given a person with no display, should hide it', () => {
    expect(labelWordOf({ kind: 'place', key: 'x', display: '  ' }, translate, 'en')).toBeNull()
  })
})
