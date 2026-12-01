import { describe, expect, it } from 'vitest'
import { SUPPORTED_LOCALES, dictionaries } from '@tides/translations'
import { trimmedName } from './trimmed-name'

describe('[nameless surfaces]', () => {
  it.each([null, undefined, '', '   ', '\n\t '])(
    'Given the name %j, trimmedName should be empty',
    (name) => {
      expect(trimmedName(name)).toBe('')
    },
  )

  it('Given a padded name, trimmedName should return it trimmed', () => {
    expect(trimmedName('  Ada  ')).toBe('Ada')
  })

  it.each(SUPPORTED_LOCALES)(
    'Given the %s catalog, the nameless birthday greeting should carry no placeholder, stray comma or double space',
    (locale) => {
      const plain = dictionaries[locale]['greeting.birthday']

      expect(plain).not.toContain('${')
      expect(plain).not.toContain(',')
      expect(plain).not.toContain('  ')
    },
  )
})
