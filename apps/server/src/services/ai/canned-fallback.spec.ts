import { describe, expect, it } from 'vitest'
import { SUPPORTED_LOCALES } from '@tides/translations'
import { buildCannedFallback } from './canned-fallback'
import { moodLessFallback } from './mood-less-fallback'

const MOOD_WORDS_IN_THE_DAILY_COPY = /intensi|sensa|sentid|sentiste|feeling|felt|strong|sentiu|forç|escala|registr|marcad|marcou/i

describe('[buildCannedFallback] an entry kept with no mood', () => {
  it.each(SUPPORTED_LOCALES)(
    'Given %s and no mood, should give the line that names no feeling and no degree',
    (locale) => {
      const canned = buildCannedFallback({ cadence: 'daily', locale, seed: 'entry-1', intensity: 3, hasMood: false })

      expect(canned).toEqual(moodLessFallback[locale])
      expect(`${canned.title} ${canned.body}`).not.toMatch(MOOD_WORDS_IN_THE_DAILY_COPY)
    },
  )

  it('Given no mood, should give the same line whatever placeholder degree the entry carries', () => {
    const quiet = buildCannedFallback({ cadence: 'daily', locale: 'es', seed: 'entry-1', intensity: 1, hasMood: false })
    const loud = buildCannedFallback({ cadence: 'daily', locale: 'es', seed: 'entry-9', intensity: 5, hasMood: false })

    expect(quiet).toEqual(loud)
  })

  it('Given the weekly cadence, should keep the weekly lines whatever the mood flag says', () => {
    expect(buildCannedFallback({ cadence: 'weekly', locale: 'en', seed: '2026-07-13', hasMood: false })).toEqual(
      buildCannedFallback({ cadence: 'weekly', locale: 'en', seed: '2026-07-13' }),
    )
  })
})

describe('[buildCannedFallback] an entry with a mood', () => {
  it.each([
    [
      'entry-1',
      3,
      'es',
      {
        title: 'En un punto medio.',
        body: 'Has elegido una intensidad media para esta sensación. Es suficiente para recordar cómo te has sentido hoy.',
      },
    ],
    [
      'entry-now',
      3,
      'en',
      { title: 'A feeling noticed', body: 'You recorded how strongly you felt today. You do not need to explain why.' },
    ],
    [
      'entry-1',
      5,
      'pt-br',
      {
        title: 'Com toda a força.',
        body: 'Seu registro mostra a intensidade máxima. Não precisa explicar mais do que aquilo que escolheu guardar.',
      },
    ],
  ] as const)('Given seed %s at degree %i in %s, should give the same line as before', (seed, intensity, locale, expected) => {
    expect(buildCannedFallback({ cadence: 'daily', locale, seed, intensity })).toEqual(expected)
    expect(buildCannedFallback({ cadence: 'daily', locale, seed, intensity, hasMood: true })).toEqual(expected)
  })
})
