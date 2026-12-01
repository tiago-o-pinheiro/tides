import { describe, expect, it } from 'vitest'
import { translations as en } from './en'
import { translations as es } from './es'
import { translations as ptBr } from './pt-br'

type Locale = 'es' | 'pt-br' | 'en'

const MEMORY_STEMS: Record<Locale, readonly string[]> = {
  es: ['corregi', 'corrig', 'corrij', 'record', 'recuerd', 'memori'],
  'pt-br': ['corrig', 'corrij', 'lembr', 'memori'],
  en: ['correct', 'remember', 'memor'],
}

const catalogs: Record<Locale, Record<string, string>> = { es, 'pt-br': ptBr, en }

const fold = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

const impliesMemory = (locale: Locale, value: string) =>
  new RegExp(`(^|[^\\p{L}])(${MEMORY_STEMS[locale].join('|')})`, 'u').test(fold(value))

const caught: [Locale, string][] = [
  ['es', 'o corregir'],
  ['es', 'lo he recordado'],
  ['es', 'lo corrige'],
  ['es', 'queda corregido'],
  ['es', 'Recuerdo'],
  ['es', 'en tu memoria'],
  ['pt-br', 'ou corrigir'],
  ['pt-br', 'eu me lembro'],
  ['pt-br', 'lembrou'],
  ['pt-br', 'na memória'],
  ['en', 'or correct'],
  ['en', 'remembered'],
  ['en', 'memory'],
]

const notCaught: [Locale, string][] = [
  ['es', 'Queda escrito.'],
  ['es', 'Lo que quieras añadir.'],
  ['es', 'Tus palabras también quedan guardadas aquí.'],
  ['es', 'incorregible'],
  ['pt-br', 'Fica registrado.'],
  ['pt-br', 'incorrigivel'],
  ['en', "It's written down."],
  ['en', 'incorrectly'],
]

describe('[impliesMemory]', () => {
  it.each(caught)('Given %s «%s», should catch it', (locale, value) => {
    expect(impliesMemory(locale, value)).toBe(true)
  })

  it.each(notCaught)('Given %s «%s», should not catch it', (locale, value) => {
    expect(impliesMemory(locale, value)).toBe(false)
  })
})

describe('[reply copy]', () => {
  for (const locale of ['es', 'pt-br', 'en'] as const) {
    it(`Given the ${locale} reply slots, should not imply a reply updates what Tides holds`, () => {
      const offenders = Object.entries(catalogs[locale])
        .filter(([key]) => key.startsWith('reply.') || key.startsWith('day.reply.'))
        .filter(([, value]) => impliesMemory(locale, String(value)))
        .map(([key]) => key)
      expect(offenders).toEqual([])
    })
  }
})
