import { describe, it, expect } from 'vitest'
import { SHOWCASE_CORPORA, showcaseLocaleOf } from './seed-showcase-corpus'
import { type ShowcaseLocale } from './seed-showcase-logic'

const LOCALES: readonly ShowcaseLocale[] = ['en', 'es', 'pt-br']
const english = SHOWCASE_CORPORA.en

describe.each(LOCALES)('[SHOWCASE_CORPORA] %s', (locale) => {
  const corpus = SHOWCASE_CORPORA[locale]

  it('Given the locale, should carry the same Station keys as the English corpus', () => {
    expect(Object.keys(corpus.reflections).sort()).toEqual(Object.keys(english.reflections).sort())
  })

  it('Given each station, should carry the same pool length as the English corpus', () => {
    for (const station of Object.keys(english.reflections) as (keyof typeof english.reflections)[]) {
      expect(corpus.reflections[station]).toHaveLength(english.reflections[station].length)
    }
  })

  it('Given the anniversaries, should carry the same keys as the English corpus', () => {
    expect(Object.keys(corpus.anniversary).sort()).toEqual(Object.keys(english.anniversary).sort())
  })

  it('Given any line, should be non-empty and unique within its pool', () => {
    for (const pool of Object.values(corpus.reflections)) {
      expect(new Set(pool).size).toBe(pool.length)
      for (const line of pool) expect(line.trim().length).toBeGreaterThan(0)
    }
    expect(corpus.today.trim().length).toBeGreaterThan(0)
  })
})

describe('[showcaseLocaleOf]', () => {
  it('Given a language tag, should normalize it to a corpus locale', () => {
    expect(showcaseLocaleOf('es')).toBe('es')
    expect(showcaseLocaleOf('PT-BR')).toBe('pt-br')
    expect(showcaseLocaleOf('en')).toBe('en')
    expect(showcaseLocaleOf('ca')).toBe('es')
    expect(showcaseLocaleOf(null)).toBe('en')
  })
})
