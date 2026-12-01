import { mkdir, mkdtemp, rename, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { DEFAULT_LOCALE, LOCALES, type Locale } from '../locale'
import type { LegalDocument, LegalDocumentSlug } from './legal-document.types'

const sourceTitled = (title: string) =>
  [`# ${title}`, '', '**Version:** 1.0', '', '---', '', '## In short', '', 'Body.', ''].join('\n')

const createLegalSourceDirectory = () => mkdtemp(path.join(tmpdir(), 'tides-legal-'))

let legalSourceDirectory: string
let readLegalDocument: (slug: LegalDocumentSlug, locale: Locale) => Promise<LegalDocument>

beforeAll(async () => {
  legalSourceDirectory = await createLegalSourceDirectory()
  process.env.TIDES_LEGAL_SOURCE_DIR = legalSourceDirectory

  const write = async (relativePath: string, title: string) => {
    const filePath = path.join(legalSourceDirectory, relativePath)
    await mkdir(path.dirname(filePath), { recursive: true })
    await writeFile(filePath, sourceTitled(title), 'utf8')
  }

  await write('terms.md', 'English terms')
  await write('privacy.md', 'English privacy')
  await write(path.join('en', 'terms.md'), 'Terms from an en subdirectory')
  await write(path.join('es', 'terms.md'), 'Condiciones')
  await write(path.join('pt-br', 'terms.md'), 'Termos')

  ;({ readLegalDocument } = await import('./read-legal-document'))
})

afterAll(async () => {
  delete process.env.TIDES_LEGAL_SOURCE_DIR
  await rm(legalSourceDirectory, { recursive: true, force: true })
})

describe('[readLegalDocument]', () => {
  it('Given a translation for the requested locale, should serve it and report that locale as the source', async () => {
    const document = await readLegalDocument('terms', 'es')

    expect(document.title).toBe('Condiciones')
    expect(document.sourceLocale).toBe('es')
    expect(document.requestedLocale).toBe('es')
  })

  it('Given a locale directory missing only one slug, should fall back per document rather than per locale', async () => {
    const [terms, privacy] = await Promise.all([
      readLegalDocument('terms', 'es'),
      readLegalDocument('privacy', 'es'),
    ])

    expect(terms.sourceLocale).toBe('es')
    expect(privacy.sourceLocale).toBe(DEFAULT_LOCALE)
    expect(privacy.title).toBe('English privacy')
  })

  it('Given the default locale, should read the root file and never look inside an en subdirectory', async () => {
    const document = await readLegalDocument('terms', DEFAULT_LOCALE)

    expect(document.title).toBe('English terms')
    expect(document.sourceLocale).toBe(DEFAULT_LOCALE)
  })

  it('Given pt-br, should read the lowercase pt-br directory that the locale token names', async () => {
    const document = await readLegalDocument('terms', 'pt-br')

    expect(document.title).toBe('Termos')
    expect(document.sourceLocale).toBe('pt-br')
  })

  it('Given a translation that is present, should still render its body through the published pipeline', async () => {
    const document = await readLegalDocument('terms', 'es')

    expect(document.colophonHtml).toContain('<strong>Version:</strong>')
    expect(document.html).toContain('<h2 id="in-short">')
  })
})

describe('[readLegalDocument] source directory contract', () => {
  it('Given no source at all, should name the exact per-locale path each translation must occupy', async () => {
    const englishPrivacy = path.join(legalSourceDirectory, 'privacy.md')
    const withheldPrivacy = path.join(legalSourceDirectory, 'privacy.withheld')
    await rename(englishPrivacy, withheldPrivacy)

    try {
      const translatedLocales = LOCALES.filter((locale) => locale !== DEFAULT_LOCALE)

      for (const locale of translatedLocales) {
        await expect(readLegalDocument('privacy', locale)).rejects.toThrow(
          path.join(legalSourceDirectory, locale, 'privacy.md'),
        )
      }

      await expect(readLegalDocument('privacy', DEFAULT_LOCALE)).rejects.toThrow(englishPrivacy)
    } finally {
      await rename(withheldPrivacy, englishPrivacy)
    }
  })

  it('Given the shipped locale tokens, should require directory names that survive a case-sensitive filesystem', () => {
    expect(LOCALES.map((locale) => locale.toLowerCase())).toEqual([...LOCALES])
  })
})
