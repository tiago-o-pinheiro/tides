import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { DEFAULT_LOCALE, type Locale } from '../locale'
import { renderLegalColophon, renderLegalMarkdown } from './render-legal-markdown'
import { splitLegalFrontMatter } from './split-legal-front-matter'
import { stripInternalContent } from './strip-internal-content'
import type { LegalDocument, LegalDocumentSlug } from './legal-document.types'

const LEGAL_SOURCE_DIRECTORY =
  process.env.TIDES_LEGAL_SOURCE_DIR ?? path.join(process.cwd(), '..', '..', '.claude', 'legal')

type LegalSourceCandidate = {
  filePath: string
  locale: Locale
}

const candidatesFor = (slug: LegalDocumentSlug, locale: Locale): LegalSourceCandidate[] => {
  const englishSource: LegalSourceCandidate = {
    filePath: path.join(LEGAL_SOURCE_DIRECTORY, `${slug}.md`),
    locale: DEFAULT_LOCALE,
  }

  if (locale === DEFAULT_LOCALE) return [englishSource]

  return [
    { filePath: path.join(LEGAL_SOURCE_DIRECTORY, locale, `${slug}.md`), locale },
    englishSource,
  ]
}

const readFirstAvailable = async (
  candidates: LegalSourceCandidate[],
): Promise<{ markdown: string; sourceLocale: Locale }> => {
  for (const candidate of candidates) {
    try {
      return { markdown: await readFile(candidate.filePath, 'utf8'), sourceLocale: candidate.locale }
    } catch {
      continue
    }
  }

  throw new Error(
    `No legal source found (looked in ${candidates.map((candidate) => candidate.filePath).join(', ')})`,
  )
}

export const readLegalDocument = async (
  slug: LegalDocumentSlug,
  locale: Locale,
): Promise<LegalDocument> => {
  const { markdown, sourceLocale } = await readFirstAvailable(candidatesFor(slug, locale))
  const frontMatter = splitLegalFrontMatter(stripInternalContent(markdown))

  return {
    slug,
    requestedLocale: locale,
    sourceLocale,
    title: frontMatter.title,
    colophonHtml: renderLegalColophon(frontMatter.colophonMarkdown),
    html: renderLegalMarkdown(frontMatter.bodyMarkdown),
  }
}
