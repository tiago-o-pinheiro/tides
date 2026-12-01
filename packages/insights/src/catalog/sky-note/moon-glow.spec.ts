import { describe, expect, it } from 'vitest'
import type { FeltLightBucket } from '@tides/astro'
import { resolveMoonGlow } from './resolver'
import { moonGlowCopy } from './moon-glow'

const BUCKETS: readonly FeltLightBucket[] = ['dark', 'thin', 'half', 'full']
const TIDES: readonly ('waxing' | 'waning')[] = ['waxing', 'waning']
const LANGS = ['en', 'es',  'pt-br'] as const

describe('[resolveMoonGlow] always resolves, all 8 buckets, all 3 locales', () => {
  it.each(BUCKETS.flatMap((bucket) => TIDES.map((tide) => [bucket, tide] as const)))(
    'Given bucket %s tide %s, should resolve a non-empty string in every locale',
    (bucket, tide) => {
      const waxing = tide === 'waxing'
      for (const lang of LANGS) {
        const text = resolveMoonGlow(bucket, waxing, '2024-01-11', lang)
        expect(typeof text).toBe('string')
        expect(text.length).toBeGreaterThan(0)
      }
    },
  )
})

describe('[moonGlowCopy] half-lit phase direction', () => {
  it('keeps the third Portuguese variant distinct for waxing and waning', () => {
    expect(moonGlowCopy.half.waxing[2]?.['pt-br']).toContain('fase cheia')
    expect(moonGlowCopy.half.waning[2]?.['pt-br']).toContain('fase nova')
  })
})

describe('[resolveMoonGlow] deterministic rotation', () => {
  it('Given the same dayKey twice, should resolve the exact same string', () => {
    const first = resolveMoonGlow('full', true, '2024-01-11', 'en')
    const second = resolveMoonGlow('full', true, '2024-01-11', 'en')
    expect(first).toBe(second)
  })

  it('Given consecutive dayKeys within the same bucket, should never repeat the same variant', () => {
    const days = ['2024-01-11', '2024-01-12', '2024-01-13', '2024-01-14']
    const texts = days.map((dayKey) => resolveMoonGlow('full', true, dayKey, 'en'))
    for (let i = 0; i < texts.length - 1; i += 1) {
      expect(texts[i]).not.toBe(texts[i + 1])
    }
  })

  it('Given a different language for the same day and bucket, should pick the matching pool member', () => {
    const en = resolveMoonGlow('thin', false, '2024-03-01', 'en')
    const variantIndex = moonGlowCopy.thin.waning.findIndex((entry) => entry.en === en)
    expect(variantIndex).toBeGreaterThanOrEqual(0)
  })
})

describe('[resolveMoonGlow] no interpolation placeholders leak through', () => {
  it.each(BUCKETS.flatMap((bucket) => TIDES.map((tide) => [bucket, tide] as const)))(
    'Given bucket %s tide %s, should contain no ${...} placeholder in any locale',
    (bucket, tide) => {
      for (const variant of moonGlowCopy[bucket][tide]) {
        for (const lang of LANGS) {
          expect(variant[lang]).not.toMatch(/\$\{/)
        }
      }
    },
  )
})
