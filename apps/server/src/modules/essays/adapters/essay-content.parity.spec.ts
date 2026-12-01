import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ESSAY_LOCALES } from '@tides/models'
import { ESSAY_BUDGET, findEssayBudgetViolations } from './essay-budget'
import { ESSAY_CONTENT_DIR } from './essay-catalog'
import { findEssayParityProblems } from './essay-parity'
import { loadEssayCatalog } from './load-essay-catalog'

const catalog = loadEssayCatalog(ESSAY_CONTENT_DIR)

const budgetViolationsIn = (source: ReturnType<typeof loadEssayCatalog>): string[] =>
  ESSAY_LOCALES.flatMap((locale) =>
    source.byLocale[locale].flatMap((essay) =>
      findEssayBudgetViolations(locale, essay).map(
        (violation) => `${essay.id}/${locale}: ${violation}`,
      ),
    ),
  )

let dir: string

const writeEssay = (id: string, locale: string, tags: string, title = 'Fixture title') => {
  mkdirSync(join(dir, id), { recursive: true })
  writeFileSync(join(dir, id, `${locale}.md`), `---\ntitle: ${title}\ntags: ${tags}\n---\nBody.\n`)
}

const writeAllLocales = (id: string, tags: string) => {
  for (const locale of ESSAY_LOCALES) writeEssay(id, locale, tags)
}

describe('[shipped essay content]', () => {
  it('Given the content directory, should hold no malformed essay', () => {
    expect(catalog.problems).toEqual([])
  })

  it('Given every essay folder, should be served in all three locales with the same tags', () => {
    expect(findEssayParityProblems(ESSAY_CONTENT_DIR)).toEqual([])
  })

  it('Given every served essay, should stay inside the length budgets', () => {
    expect(budgetViolationsIn(catalog)).toEqual([])
  })
})

describe('[essay parity check]', () => {
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'essay-parity-'))
  })
  afterEach(() => {
    rmSync(dir, { recursive: true, force: true })
  })

  it('Given an empty directory, should find nothing to complain about', () => {
    expect(findEssayParityProblems(dir)).toEqual([])
  })

  it('Given an essay present in all three locales with equal tags, should pass', () => {
    writeAllLocales('complete', 'general')

    expect(findEssayParityProblems(dir)).toEqual([])
  })

  it('Given an essay missing a locale, should name the locale it is not served in', () => {
    writeEssay('half', 'en', 'general')
    writeEssay('half', 'es', 'general')

    expect(findEssayParityProblems(dir)).toEqual(['half: not served in pt-br'])
  })

  it('Given an essay whose file is broken in one locale, should treat that locale as missing', () => {
    writeAllLocales('broken', 'general')
    writeFileSync(join(dir, 'broken', 'es.md'), 'no frontmatter at all')

    expect(findEssayParityProblems(dir)).toEqual(['broken: not served in es'])
  })

  it('Given an essay whose tags differ between locales, should say so', () => {
    writeEssay('drift', 'en', 'general')
    writeEssay('drift', 'es', 'general')
    writeEssay('drift', 'pt-br', 'mood:sad')

    expect(findEssayParityProblems(dir)).toEqual(['drift: tags differ between locales'])
  })

  it('Given the same tags in a different order, should not call them different', () => {
    writeEssay('ordered', 'en', 'general, mood:sad')
    writeEssay('ordered', 'es', 'mood:sad, general')
    writeEssay('ordered', 'pt-br', 'general,mood:sad')

    expect(findEssayParityProblems(dir)).toEqual([])
  })
})

describe('[essay length budgets]', () => {
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'essay-budget-'))
  })
  afterEach(() => {
    rmSync(dir, { recursive: true, force: true })
  })

  it('Given the design’s numbers, should hold exactly them', () => {
    expect(ESSAY_BUDGET).toEqual({
      titleMaxChars: 32,
      openerMaxChars: 60,
      bodyWordsMin: 220,
      bodyWordsTarget: 300,
      bodyWordsHardMax: 330,
      afterOpenerParagraphsMin: 3,
      afterOpenerParagraphsMax: 6,
      paragraphMaxWords: 70,
    })
  })

  it('Given a fixture essay over a budget, should be caught by the same check', () => {
    mkdirSync(join(dir, 'too-long'))
    writeFileSync(
      join(dir, 'too-long', 'en.md'),
      `---\ntitle: ${'x'.repeat(40)}\ntags: general\n---\nOne line.\n`,
    )

    expect(budgetViolationsIn(loadEssayCatalog(dir))).not.toEqual([])
  })
})
