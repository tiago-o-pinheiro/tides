import { describe, expect, it } from 'vitest'
import { cormorantItalicLineCount } from '@tides/utils'
import { lintPatternCopy } from './copy-lint'
import { LEANING_COPY } from './leaning-copy'
import { PATTERN_COPY } from './pattern-copy'
import type { PatternCopyLang } from './types'

const LANGS: PatternCopyLang[] = ['en', 'es',  'pt-br']

const SHIPPING_FAMILIES = ['leaning-warmth', 'leaning-humidity', 'leaning-rain', 'leaning-cloud']

const ORACLE_BODY_FONT_SIZE = 20
const NARROW_DEVICE_MEASURE_DP = 312
const MAX_RENDERED_LINES = 3

const OPENERS: Record<PatternCopyLang, string> = {
  en: 'So far,',
  es: 'Hasta ahora,',
  'pt-br': 'Até agora,',
}

const CLOSERS: Record<PatternCopyLang, string> = {
  en: 'It may not hold.',
  es: 'Puede que esto cambie.',
  'pt-br': 'Talvez isso mude.',
}

const everyLeaf = (): [string, string, PatternCopyLang, string][] =>
  Object.entries(LEANING_COPY).flatMap(([templateId, variants]) =>
    Object.entries(variants).flatMap(([direction, leaf]) =>
      LANGS.map(
        (lang) => [templateId, direction, lang, leaf.body[lang]!] as [string, string, PatternCopyLang, string],
      ),
    ),
  )

describe('[leaning copy catalog]', () => {
  it('Given the registry, should hold exactly the four shipping families, both directions, in all three locales', () => {
    expect(Object.keys(LEANING_COPY).sort()).toEqual([...SHIPPING_FAMILIES].sort())
    for (const [templateId, variants] of Object.entries(LEANING_COPY)) {
      expect(Object.keys(variants).sort(), templateId).toEqual(['higher', 'lower'])
      for (const [direction, leaf] of Object.entries(variants)) {
        for (const lang of LANGS) {
          expect(leaf.body[lang], `${templateId}.${direction}.${lang}`).toBeTruthy()
        }
      }
    }
    expect(everyLeaf()).toHaveLength(24)
  })

  it('Given the excluded pair, should carry no leaf — apparent warmth has no mature sibling and pressure is quarantined in UNVETTED_COPY', () => {
    expect(LEANING_COPY['leaning-apparent']).toBeUndefined()
    expect(LEANING_COPY['leaning-pressure']).toBeUndefined()
    expect(PATTERN_COPY['pattern-pressure']).toBeUndefined()
  })

  it('Given every shipping family, should have a mature sibling to fall into when the hedge drops away', () => {
    for (const templateId of SHIPPING_FAMILIES) {
      expect(PATTERN_COPY[templateId.replace('leaning-', 'pattern-')], templateId).toBeDefined()
    }
  })

  it('Given every leaning body, should render in three lines or fewer at the narrow-device measure', () => {
    const overrunning = everyLeaf().filter(
      ([, , , body]) =>
        cormorantItalicLineCount(body, ORACLE_BODY_FONT_SIZE, NARROW_DEVICE_MEASURE_DP) >
        MAX_RENDERED_LINES,
    )

    expect(overrunning).toEqual([])
  })

  it('Given every leaning body, should pass the banned-token lint and carry the modal register', () => {
    for (const [templateId, direction, lang, body] of everyLeaf()) {
      const violations = lintPatternCopy(body, lang, { requireModal: true })
      expect(violations, `${templateId}.${direction}.${lang}: ${violations.join(', ')}`).toEqual([])
    }
  })

  it('Given every leaning body, should open and close on its locale fixed frame — the hedge is grammatical, never punctuational', () => {
    for (const [templateId, direction, lang, body] of everyLeaf()) {
      expect(body.startsWith(OPENERS[lang]), `${templateId}.${direction}.${lang} opener`).toBe(true)
      expect(body.endsWith(CLOSERS[lang]), `${templateId}.${direction}.${lang} closer`).toBe(true)
    }
  })
})
