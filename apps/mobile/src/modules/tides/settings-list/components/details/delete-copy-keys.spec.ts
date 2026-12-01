import { describe, expect, it } from 'vitest'
import { SUPPORTED_LOCALES, dictionaries } from '@tides/translations'
import { deleteCopyKeysFor } from './delete-copy-keys'

describe('[deleteCopyKeysFor]', () => {
  it('Given a platform that carries astrology, should keep today\'s body and no Health line', () => {
    for (const appleHealthCarried of [true, false]) {
      expect(deleteCopyKeysFor({ astrologyCarried: true, appleHealthCarried })).toEqual([
        'you.data.delete.body',
      ])
    }
  })

  it('Given a platform without astrology or Health, should use the iOS body alone', () => {
    expect(deleteCopyKeysFor({ astrologyCarried: false, appleHealthCarried: false })).toEqual([
      'you.data.delete.body.ios',
    ])
  })

  it('Given a platform without astrology and with Health, should add the Health line', () => {
    expect(deleteCopyKeysFor({ astrologyCarried: false, appleHealthCarried: true })).toEqual([
      'you.data.delete.body.ios',
      'you.data.delete.health',
    ])
  })

  it.each(SUPPORTED_LOCALES)('Given %s, the iOS body should name no birth data and name dreams', (locale) => {
    const body = dictionaries[locale]['you.data.delete.body.ios']

    expect(body).not.toMatch(/birth data|datos de nacimiento|dados de nascimento/i)
    expect(body).toMatch(/dream|sue[ñn]o|sonho/i)
  })

  it.each(SUPPORTED_LOCALES)('Given %s, the Android body should name its birth data as today', (locale) => {
    expect(dictionaries[locale]['you.data.delete.body']).toMatch(
      /birth data|datos de nacimiento|dados de nascimento/i,
    )
  })
})
