import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { APP_NAME } from '../core/constants'
import { readLegalDocument } from '../core/legal'
import { LEGAL_DOCUMENT_SLUGS, type LegalDocumentSlug } from '../core/legal/legal-document.types'
import { splitLegalFrontMatter } from '../core/legal/split-legal-front-matter'
import { DEFAULT_LOCALE, LOCALES, type Locale } from '../core/locale'
import { getMarketingCopy } from './index'

const legalSourceDirectory = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  '..',
  '..',
  '..',
  '.claude',
  'legal',
)

const readSourceFrontMatter = async (slug: LegalDocumentSlug, locale: Locale) => {
  const filePath =
    locale === DEFAULT_LOCALE
      ? path.join(legalSourceDirectory, `${slug}.md`)
      : path.join(legalSourceDirectory, locale, `${slug}.md`)

  return splitLegalFrontMatter(await readFile(filePath, 'utf8'))
}

const readDocumentHeading = async (slug: LegalDocumentSlug, locale: Locale) =>
  (await readSourceFrontMatter(slug, locale)).title

const VERSION_LINE = /^\*\*[^*:]+:\*\*\s*(\d+(?:\.\d+)+)\s*$/

const readPublishedVersion = async (slug: LegalDocumentSlug, locale: Locale) => {
  const { colophonMarkdown } = await readSourceFrontMatter(slug, locale)
  const versionLine = colophonMarkdown
    .split('\n')
    .map((line) => line.match(VERSION_LINE))
    .find((match) => match !== null)

  return versionLine?.[1] ?? ''
}

const documentNameFrom = (heading: string) => heading.replace(`${APP_NAME} — `, '')

const localeAndSlug = LOCALES.flatMap((locale) =>
  LEGAL_DOCUMENT_SLUGS.map((slug) => [locale, slug] as const),
)

describe('[legal document naming]', () => {
  it.each(localeAndSlug)(
    'Given %s %s, should give the page the same document name the document gives itself',
    async (locale, slug) => {
      const heading = await readDocumentHeading(slug, locale)

      expect(getMarketingCopy(locale).meta[slug].title.toLowerCase()).toBe(
        `${documentNameFrom(heading)}: ${APP_NAME}`.toLowerCase(),
      )
    },
  )

  it.each(localeAndSlug)(
    'Given %s %s, should render the current published source without language fallback',
    async (locale, slug) => {
      const document = await readLegalDocument(slug, locale)
      const version = await readPublishedVersion(slug, locale)

      expect(version).toMatch(/^\d+(\.\d+)+$/)

      expect(document.sourceLocale).toBe(locale)
      expect(document.requestedLocale).toBe(locale)
      expect(document.colophonHtml).toContain(version)
      expect(document.colophonHtml).toContain('hello@example.com')
      expect(document.html.length).toBeGreaterThan(1_000)
    },
  )

  it.each(LOCALES)('Given the %s footer, should publish the legal contact address', (locale) => {
    expect(getMarketingCopy(locale).site.footer.contact).toBe('hello@example.com')
  })

  it('Given the published English privacy policy, should preserve the Play deletion-request anchor', async () => {
    const document = await readLegalDocument('privacy', 'en')

    expect(document.html).toContain('id="8-how-to-exercise-your-rights"')
  })
})
