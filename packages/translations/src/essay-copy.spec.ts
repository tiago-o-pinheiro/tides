import { describe, expect, it } from 'vitest'
import { translations as en } from './en'
import { translations as es } from './es'
import { translations as ptBr } from './pt-br'

const ESSAY_KEYS = [
  'you.essay.door.a11y',
  'you.essay.kept',
  'you.essay.minutes',
  'you.essay.minutes.one',
  'you.essay.action.keep',
  'you.essay.action.keep.a11y',
  'you.essay.action.unkeep',
  'you.essay.action.unkeep.a11y',
  'you.essay.action.decline',
  'you.essay.action.decline.a11y',
  'you.essay.declined',
  'you.essay.action.restore',
  'you.essay.action.restore.a11y',
  'you.essay.full',
  'you.essay.announce.kept',
  'you.essay.announce.unkept',
  'you.essay.write-failed',
] as const

const DICTIONARIES = { en, es, 'pt-br': ptBr } as const

describe('[translations] essay copy', () => {
  for (const [locale, dictionary] of Object.entries(DICTIONARIES)) {
    const essayKeys = (): string[] =>
      Object.keys(dictionary)
        .filter((key) => key.startsWith('you.essay.'))
        .sort()

    it(`Given the ${locale} dictionary, should hold exactly the essay keys the design names`, () => {
      expect(essayKeys()).toEqual([...ESSAY_KEYS].sort())
    })

    it(`Given the ${locale} dictionary, should speak without exclamation or urgency marks`, () => {
      const loud = ESSAY_KEYS.filter((key) => /[!¡]/.test(dictionary[key]))

      expect(loud).toEqual([])
    })

    it(`Given the ${locale} dictionary, should name no number, date or state`, () => {
      const counted = ESSAY_KEYS.filter((key) => /\d/.test(dictionary[key]))

      expect(counted).toEqual([])
    })
  }
})
