import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { loadEssayCatalog } from './load-essay-catalog'

let dir: string

const writeEssay = (id: string, locale: string, header: string, body = 'Fixture body.') => {
  mkdirSync(join(dir, id), { recursive: true })
  writeFileSync(join(dir, id, `${locale}.md`), `---\n${header}\n---\n${body}\n`)
}

const valid = (title: string) => `title: ${title}\ntags: general`

describe('[loadEssayCatalog]', () => {
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'essays-'))
  })
  afterEach(() => {
    rmSync(dir, { recursive: true, force: true })
  })

  it('Given an empty directory, should be a valid empty catalog', () => {
    const catalog = loadEssayCatalog(dir)
    expect(catalog.byLocale).toEqual({ en: [], es: [], 'pt-br': [] })
    expect(catalog.problems).toEqual([])
  })

  it('Given a directory that does not exist, should be a valid empty catalog', () => {
    expect(loadEssayCatalog(join(dir, 'missing')).byLocale.en).toEqual([])
  })

  it('Given a stray file beside the essay folders, should ignore it', () => {
    writeFileSync(join(dir, 'README.md'), 'notes')
    expect(loadEssayCatalog(dir)).toMatchObject({ problems: [], knownIds: new Set() })
  })

  it('Given an essay in all three locales, should serve each locale its own file', () => {
    writeEssay('fixture-a', 'en', valid('Fixture essay A en'))
    writeEssay('fixture-a', 'es', valid('Fixture essay A es'))
    writeEssay('fixture-a', 'pt-br', valid('Fixture essay A pt'))

    const catalog = loadEssayCatalog(dir)

    expect(catalog.byLocale.es).toEqual([
      { id: 'fixture-a', tags: ['general'], title: 'Fixture essay A es', body: 'Fixture body.' },
    ])
    expect(catalog.byLocale['pt-br'][0]?.title).toBe('Fixture essay A pt')
  })

  it('Given an essay missing a locale, should not serve it there and should not fall back', () => {
    writeEssay('fixture-a', 'en', valid('Fixture essay A en'))
    writeEssay('fixture-a', 'es', valid('Fixture essay A es'))

    const catalog = loadEssayCatalog(dir)

    expect(catalog.byLocale['pt-br']).toEqual([])
    expect(catalog.byLocale.en).toHaveLength(1)
    expect(catalog.problems).toEqual([])
  })

  it('Given a locale file with an unknown tag, should refuse that file only and report it', () => {
    writeEssay('fixture-a', 'en', 'title: Fixture essay A\ntags: mood:angry')
    writeEssay('fixture-a', 'es', valid('Fixture essay A es'))

    const catalog = loadEssayCatalog(dir)

    expect(catalog.byLocale.en).toEqual([])
    expect(catalog.byLocale.es).toHaveLength(1)
    expect(catalog.problems).toEqual(['fixture-a/en: unknown tag "mood:angry"'])
  })

  it.each(['Fixture_A', 'fixture a', '-fixture', 'fixture--a', 'FIXTURE'])(
    'Given the malformed id "%s", should refuse the whole folder',
    (id) => {
      writeEssay(id, 'en', valid('Fixture essay A'))
      const catalog = loadEssayCatalog(dir)
      expect(catalog.byLocale.en).toEqual([])
      expect(catalog.problems).toEqual([`${id}: malformed essay id`])
    },
  )

  it('Given a misnamed locale file, should report it rather than ignore it', () => {
    writeEssay('fixture-a', 'pt-BR', valid('Fixture essay A'))
    expect(loadEssayCatalog(dir).problems).toContain('fixture-a: unexpected file "pt-BR.md"')
  })

  it('Given several essays, should list them by id', () => {
    writeEssay('fixture-b', 'en', valid('Fixture essay B'))
    writeEssay('fixture-a', 'en', valid('Fixture essay A'))
    expect(loadEssayCatalog(dir).byLocale.en.map((essay) => essay.id)).toEqual(['fixture-a', 'fixture-b'])
  })
})
