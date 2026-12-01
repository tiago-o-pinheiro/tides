import { describe, it, expect } from 'vitest'
import { buildMindsetFallback } from './mindset-fallback'
import { SUPPORTED_LOCALES } from '@tides/translations'

const TIMES = ['morning', 'afternoon', 'evening', 'night'] as const

describe('[buildMindsetFallback]', () => {
  it('Given every time-of-day and locale, should return a non-empty title and body', () => {
    for (const timeOfDay of TIMES) {
      for (const locale of SUPPORTED_LOCALES) {
        const result = buildMindsetFallback({ locale, timeOfDay })
        expect(result.title.length).toBeGreaterThan(0)
        expect(result.body.length).toBeGreaterThan(0)
      }
    }
  })

  it('Given the same key, should be stable and locale-specific', () => {
    expect(buildMindsetFallback({ locale: 'es', timeOfDay: 'night' }).title).toBe(
      'Esta noche',
    )
    expect(buildMindsetFallback({ locale: 'pt-br', timeOfDay: 'morning' }).title).toBe(
      'No começo do dia',
    )
  })
})
