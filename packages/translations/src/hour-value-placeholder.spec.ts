import { describe, expect, it } from 'vitest'
import { translations as en } from './en'
import { translations as es } from './es'
import { translations as ptBr } from './pt-br'

const HOUR_VALUE_KEY = 'you.notifications.daily-reminder.hour-value' as const

const DICTIONARIES = {
  en,
  es,
  'pt-br': ptBr,
} as const

describe('[translations] daily-reminder hour-value placeholder', () => {
  for (const [locale, dictionary] of Object.entries(DICTIONARIES)) {
    it(`Given the ${locale} dictionary, should keep the literal \${hour} placeholder`, () => {
      expect(dictionary[HOUR_VALUE_KEY]).toContain('${hour}')
    })
  }
})
