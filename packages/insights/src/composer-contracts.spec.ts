import { describe, expect, it } from 'vitest'
import { aspectHouseOverlay } from './catalog/aspect-house-overlay'
import { houseArchetypes } from './catalog/house-archetypes'
import { innerPlanetHouseArchetypes } from './catalog/inner-planet-house-archetypes'
import { getAllInsightTemplates } from './get-template'
import { extractSignOpener, stitchInnerPlanetFullByHouse } from './stitch-composer'
import type { CurrentMoonMoodTemplate, HouseNumber, InnerPlanetInSignTemplate, Lang, WindowPhase } from './types'

const LANGS: Lang[] = ['en', 'es',  'pt-br']
const EM_DASH = '—'
const HOUSE_NUMBERS: HouseNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
const WINDOW_PHASES: WindowPhase[] = ['early', 'mid', 'late']

const innerPlanetMinimalCells = getAllInsightTemplates()
  .filter((t): t is InnerPlanetInSignTemplate => t.type === 'inner-planet-in-sign')
  .flatMap((template) =>
    LANGS.flatMap((lang) => {
      const slot = template.copy.full?.default
      const value = slot?.[lang]
      if (value === undefined) return []
      return [{ id: template.id, lang, value }]
    }),
  )

// ---------------------------------------------------------------------------
// Contract 1 — inner-planet-in-sign minimal openers are self-contained and
// em-dash-free (v2 friendly register, .claude/context/insight-voice.md).
//
// `extractSignOpener` now falls back to the first period when no em-dash is
// present, because v2 minimal.default sentence 1 is a complete, dash-free
// thought on its own. The stitch's em-dash budget (house continuations may
// carry one) depends on the opener itself contributing zero.
// ---------------------------------------------------------------------------

describe('[composer-contract] inner-planet-in-sign Minimal openers are self-contained, em-dash-free sentences', () => {
  it.each(innerPlanetMinimalCells)(
    'Given $id ($lang), extractSignOpener should return a complete sentence with no em-dash',
    ({ value }) => {
      const opener = extractSignOpener(value)
      expect(opener).toBeDefined()
      expect((opener ?? '').length).toBeGreaterThan(0)
      expect(opener?.endsWith('.')).toBe(true)
      expect(opener).not.toContain(EM_DASH)
    },
  )
})

const innerPlanetTemplates = getAllInsightTemplates().filter(
  (t): t is InnerPlanetInSignTemplate => t.type === 'inner-planet-in-sign',
)

const REPRESENTATIVE_HOUSE: HouseNumber = 1

const innerPlanetStitchCells = innerPlanetTemplates.flatMap((template) =>
  LANGS.map((lang) => ({ id: template.id, lang, template })),
)

describe('[composer-contract] stitchInnerPlanetFullByHouse stays within the one-em-dash budget', () => {
  it.each(innerPlanetStitchCells)(
    'Given $id ($lang) at house 1, should return a defined string with at most one em-dash',
    ({ template, lang }) => {
      const stitched = stitchInnerPlanetFullByHouse(template, REPRESENTATIVE_HOUSE, lang)
      expect(typeof stitched).toBe('string')
      const emDashCount = (stitched ?? '').split(EM_DASH).length - 1
      expect(emDashCount).toBeLessThanOrEqual(1)
    },
  )
})

const innerPlanetArchetypeCells = HOUSE_NUMBERS.flatMap((house) =>
  LANGS.flatMap((lang) => {
    const value = innerPlanetHouseArchetypes[house]?.[lang]
    if (value === undefined) return []
    return [{ key: `inner-planet-archetype/h${house}`, lang, value }]
  }),
)

const seasonalSunArchetypeCells = HOUSE_NUMBERS.flatMap((house) =>
  WINDOW_PHASES.flatMap((window) =>
    LANGS.flatMap((lang) => {
      const value = houseArchetypes[house][window]?.[lang]
      if (value === undefined) return []
      return [{ key: `seasonal-sun-archetype/h${house}/${window}`, lang, value }]
    }),
  ),
)

describe('[composer-contract] inner-planet house archetypes start with `, ` lowercase', () => {
  it.each(innerPlanetArchetypeCells)(
    'Given $key ($lang), should start with `, ` and have a lowercase first body char',
    ({ value }) => {
      expect(value.startsWith(', ')).toBe(true)
      const firstBodyChar = value.charAt(2)
      expect(firstBodyChar).toBe(firstBodyChar.toLowerCase())
    },
  )
})

describe('[composer-contract] seasonal-sun-sign house archetypes start with `, ` lowercase', () => {
  it.each(seasonalSunArchetypeCells)(
    'Given $key ($lang), should start with `, ` and have a lowercase first body char',
    ({ value }) => {
      expect(value.startsWith(', ')).toBe(true)
      const firstBodyChar = value.charAt(2)
      expect(firstBodyChar).toBe(firstBodyChar.toLowerCase())
    },
  )
})

// ---------------------------------------------------------------------------
// Contract 3 — aspect house-overlay sentences end with a period.
//
// `composeAspectHouseOverlay` concatenates `body + ' ' + overlay` with no
// trim, no capitalisation, no terminal-punctuation injection. The overlay
// is appended as a self-contained second sentence; missing the period
// leaves the stitched Full-tier card without a terminator.
// ---------------------------------------------------------------------------

const overlayCells = HOUSE_NUMBERS.flatMap((house) =>
  LANGS.flatMap((lang) => {
    const value = aspectHouseOverlay[house]?.[lang]
    if (value === undefined) return []
    return [{ key: `aspect-house-overlay/h${house}`, lang, value }]
  }),
)

describe('[composer-contract] aspect house-overlay sentences end with `.`', () => {
  it.each(overlayCells)('Given $key ($lang), should end with `.`', ({ value }) => {
    expect(value.endsWith('.')).toBe(true)
  })
})

// ---------------------------------------------------------------------------
// Contract 4 — every moon-mood `composerOpener` ships all four langs.
//
// `stitchMoonMoodFullByNatalHouse` builds a Full × natal-house card by
// concatenating `template.composerOpener?.[lang] ?? template.composerOpener

const findMoonMoodTemplates = getAllInsightTemplates().filter(
  (t): t is CurrentMoonMoodTemplate => t.type === 'current-moon-mood',
)

const moonMoodOpenerCells = findMoonMoodTemplates.flatMap((template) =>
  LANGS.map((lang) => ({ id: template.id, lang })),
)

describe('[composer-contract] moon-mood composerOpener ships all four langs', () => {
  it.each(moonMoodOpenerCells)(
    'Given $id ($lang), should have a non-empty composerOpener slot',
    ({ id, lang }) => {
      const template = findMoonMoodTemplates.find((t) => t.id === id)
      const opener = template?.composerOpener?.[lang]
      expect(typeof opener).toBe('string')
      expect((opener ?? '').length).toBeGreaterThan(0)
    },
  )
})

// current-moon-mood composerOpener is that sign's own minimal.default first
// sentence (per language), trailing period stripped — no em-dash, no
// restatement of the card's title placement clause ("The Moon is in Aries
// today" / "La Luna está en Aries hoy" / etc). Mirrors the
// inner-planet-in-sign contract above: the opener is a complete, self-
// contained thought that carries zero em-dashes of its own, leaving the
// stitch's one-em-dash budget entirely to the house-archetype continuation.
const PLACEMENT_CLAUSES: Record<Lang, RegExp> = {
  en: /\bthe moon is in\b/i,
  es: /\bla luna está en\b/i,
  'pt-br': /\ba lua está em\b/i,
}

describe('[composer-contract] moon-mood composerOpener carries a sign tell', () => {
  it.each(moonMoodOpenerCells)(
    'Given $id ($lang), composerOpener should equal minimal.default sentence 1 minus the trailing period, with no em-dash and no placement restatement',
    ({ id, lang }) => {
      const template = findMoonMoodTemplates.find((t) => t.id === id)
      const opener = template?.composerOpener?.[lang] ?? ''
      const fullDefault = template?.copy.full?.default?.[lang] ?? ''
      const expectedOpener = fullDefault.slice(0, fullDefault.indexOf('.'))

      expect(opener).not.toContain(EM_DASH)
      expect(opener).not.toMatch(PLACEMENT_CLAUSES[lang])
      expect(opener).toBe(expectedOpener)
    },
  )
})
