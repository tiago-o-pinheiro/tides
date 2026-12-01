import { describe, expect, it } from 'vitest'
import { lintPatternCopy } from './copy-lint'
import { PATTERN_COPY } from './pattern-copy'
import { UNVETTED_COPY } from './unvetted-copy'
import type { PatternCopyLang } from './types'

const LANGS: PatternCopyLang[] = ['en', 'es',  'pt-br']

const LUNAR_TEMPLATES = new Set(['pattern-moon-phase', 'pattern-moon-sign', 'pattern-natal-moon'])

const ALL_COPY = { ...PATTERN_COPY, ...UNVETTED_COPY }

describe('[copy lint — catalog]', () => {
  it('Given every title in the catalog (vetted and unvetted), should pass the banned-token lint in all four languages', () => {
    for (const [templateId, variants] of Object.entries(ALL_COPY)) {
      for (const [variant, leaf] of Object.entries(variants)) {
        for (const lang of LANGS) {
          const violations = lintPatternCopy(leaf.title[lang]!, lang)
          expect(violations, `${templateId}.${variant}.title.${lang}: ${violations.join(', ')}`).toEqual([])
        }
      }
    }
  })

  it('Given every body in the catalog, should pass the banned-token lint and carry the modal register', () => {
    for (const [templateId, variants] of Object.entries(ALL_COPY)) {
      for (const [variant, leaf] of Object.entries(variants)) {
        for (const lang of LANGS) {
          const violations = lintPatternCopy(leaf.body[lang]!, lang, { requireModal: true })
          expect(violations, `${templateId}.${variant}.body.${lang}: ${violations.join(', ')}`).toEqual([])
        }
      }
    }
  })

  it('Given the eight lunar-family bodies, should carry the double-hedge marker in all four languages', () => {
    let lunarLeaves = 0
    for (const [templateId, variants] of Object.entries(ALL_COPY)) {
      if (!LUNAR_TEMPLATES.has(templateId)) continue
      for (const [variant, leaf] of Object.entries(variants)) {
        lunarLeaves++
        for (const lang of LANGS) {
          const violations = lintPatternCopy(leaf.body[lang]!, lang, {
            requireModal: true,
            requireLunarHedge: true,
          })
          expect(violations, `${templateId}.${variant}.body.${lang}: ${violations.join(', ')}`).toEqual([])
        }
      }
    }
    expect(lunarLeaves).toBe(8)
  })
})

describe('[copy lint — the lint itself]', () => {
  it('Given a deliberately violating English string, should fail with the specific violations', () => {
    const violations = lintPatternCopy(
      'The full moon will make you feel 20% worse tomorrow!',
      'en',
      { requireModal: true, requireLunarHedge: true },
    )
    expect(violations).toContain('banned token: will')
    expect(violations).toContain('banned token: tomorrow')
    expect(violations).toContain('digit')
    expect(violations).toContain('percent sign')
    expect(violations).toContain('exclamation mark')
    expect(violations).toContain('missing modal register')
    expect(violations).toContain('missing lunar double hedge')
  })

  it('Given causal or advisory phrasing per language, should flag the banned token', () => {
    expect(lintPatternCopy('Esto pasa porque la luna provoca cambios', 'es')).toEqual([
      'banned token: porque',
      'banned token: provoca',
    ])
    expect(lintPatternCopy('Você vai se sentir melhor amanhã', 'pt-br')).toEqual([
      'banned token: amanhã',
      'banned token: vai se sentir',
    ])
  })

  it('Given banned words embedded inside longer words, should not false-positive', () => {
    expect(lintPatternCopy('a willing stillness, unavoidably calm, may stay', 'en', { requireModal: true })).toEqual([])
  })

  it('Given a body without any modal marker, should require the register', () => {
    expect(lintPatternCopy('The rain is loud.', 'en', { requireModal: true })).toEqual([
      'missing modal register',
    ])
  })

  it('Given a lunar body with a single hedge only, should still require the double hedge', () => {
    const violations = lintPatternCopy('Some people feel this at the full moon.', 'en', {
      requireModal: true,
      requireLunarHedge: true,
    })
    expect(violations).toEqual(['missing lunar double hedge'])
  })

  it('Given the newly hardened tokens per language, should flag each one', () => {
    expect(lintPatternCopy('You must try to notice this', 'en')).toEqual([
      'banned token: try',
      'banned token: must',
    ])
    expect(lintPatternCopy('No need to worry about it', 'en')).toEqual(['banned token: need to'])
    expect(lintPatternCopy('Notarás que estás más calmado y tendrás más espacio', 'es')).toEqual([
      'banned token: notarás',
      'banned token: tendrás',
    ])
    expect(lintPatternCopy('Serás una persona distinta mañana', 'es')).toEqual([
      'banned token: mañana',
      'banned token: serás',
    ])
    expect(lintPatternCopy('Vai notar e vai perceber uma diferença, vai sentir mais leve', 'pt-br')).toEqual([
      'banned token: vai notar',
      'banned token: vai perceber',
      'banned token: vai sentir',
    ])
    expect(lintPatternCopy('Você será mais calmo, estará mais presente, sentirá diferente', 'pt-br')).toEqual([
      'banned token: será',
      'banned token: estará',
      'banned token: sentirá',
    ])
  })

  it('Given a string with an unresolved interpolation brace, should flag it in every language', () => {
    expect(lintPatternCopy('Under {{sign}} today', 'en')).toContain('unresolved interpolation brace')
    expect(lintPatternCopy('Bajo el signo de {{sign}}', 'es')).toContain('unresolved interpolation brace')
    expect(lintPatternCopy('Sob o signo de {{sign}}', 'pt-br')).toContain('unresolved interpolation brace')
  })
})
