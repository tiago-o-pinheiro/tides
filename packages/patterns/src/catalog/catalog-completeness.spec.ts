import { describe, expect, it } from 'vitest'
import { PATTERN_COPY } from './pattern-copy'
import { UNVETTED_COPY } from './unvetted-copy'
import type { PatternCopyLang } from './types'

const LANGS: PatternCopyLang[] = ['en', 'es',  'pt-br']

const VETTED_VARIANTS: Record<string, string[]> = {
  'pattern-warmth': ['higher', 'lower'],
  'pattern-humidity': ['higher', 'lower'],
  'pattern-cloud': ['higher', 'lower'],
  'pattern-wind': ['higher', 'lower'],
  'pattern-rain': ['higher', 'lower'],
  'pattern-bright': ['higher', 'lower'],
  'pattern-daylight': ['higher', 'lower'],
  'pattern-weather-kind': ['rain-higher', 'rain-lower'],
  'pattern-moon-phase': ['full', 'new', 'waxing', 'waning'],
  'pattern-pressure-fall': ['higher', 'lower'],
  'pattern-rain-lead': ['higher', 'lower'],
  'pattern-moon-sign': ['higher', 'lower'],
  'pattern-natal-moon': ['higher', 'lower'],
}

describe('[pattern copy catalog completeness]', () => {
  it('Given the registry, should cover exactly the vetted templates and variants (28 leaves)', () => {
    expect(Object.keys(PATTERN_COPY).sort()).toEqual(Object.keys(VETTED_VARIANTS).sort())
    let leafCount = 0
    for (const [templateId, variants] of Object.entries(VETTED_VARIANTS)) {
      expect(Object.keys(PATTERN_COPY[templateId]!).sort()).toEqual([...variants].sort())
      leafCount += variants.length
    }
    expect(leafCount).toBe(28)
  })

  it('Given every vetted leaf, should carry a non-empty title and body in all three locales', () => {
    for (const [templateId, variants] of Object.entries(PATTERN_COPY)) {
      for (const [variant, leaf] of Object.entries(variants)) {
        for (const lang of LANGS) {
          expect(leaf.title[lang], `${templateId}.${variant}.title.${lang}`).toBeTruthy()
          expect(leaf.body[lang], `${templateId}.${variant}.body.${lang}`).toBeTruthy()
        }
      }
    }
  })

  it('keeps the higher-intensity direction explicit in every localized title', () => {
    for (const [templateId, variants] of Object.entries(PATTERN_COPY)) {
      for (const [variant, leaf] of Object.entries(variants)) {
        if (leaf.title.en?.startsWith('More intensity') !== true) continue
        expect(leaf.title.es, `${templateId}.${variant}.title.es`).toMatch(/^más intensidad/i)
        expect(leaf.title['pt-br'], `${templateId}.${variant}.title.pt-br`).toMatch(/^mais intensidade/i)
      }
    }
  })

  it('Given pattern-pressure, should live only in UNVETTED_COPY with both variants complete', () => {
    expect(PATTERN_COPY['pattern-pressure']).toBeUndefined()
    const pressure = UNVETTED_COPY['pattern-pressure']!
    expect(Object.keys(pressure).sort()).toEqual(['higher', 'lower'])
    for (const leaf of Object.values(pressure)) {
      for (const lang of LANGS) {
        expect(leaf.title[lang]).toBeTruthy()
        expect(leaf.body[lang]).toBeTruthy()
      }
    }
    expect(Object.keys(UNVETTED_COPY)).toEqual(['pattern-pressure'])
  })

  it('Given both moon-sign variants, should carry ${sign} verbatim in title and body in all three locales', () => {
    const moonSign = PATTERN_COPY['pattern-moon-sign']!
    for (const variant of ['higher', 'lower']) {
      const leaf = moonSign[variant]!
      for (const lang of LANGS) {
        expect(leaf.title[lang]).toContain('${sign}')
        expect(leaf.body[lang]).toContain('${sign}')
      }
    }
  })

  it('Given every non-moon-sign leaf, should contain no interpolation placeholder', () => {
    for (const [templateId, variants] of Object.entries({ ...PATTERN_COPY, ...UNVETTED_COPY })) {
      if (templateId === 'pattern-moon-sign') continue
      for (const leaf of Object.values(variants)) {
        for (const lang of LANGS) {
          expect(leaf.title[lang]).not.toContain('${')
          expect(leaf.body[lang]).not.toContain('${')
        }
      }
    }
  })
})
