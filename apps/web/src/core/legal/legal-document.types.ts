import type { Locale } from '../locale'

export const LEGAL_DOCUMENT_SLUGS = ['privacy', 'terms'] as const

export type LegalDocumentSlug = (typeof LEGAL_DOCUMENT_SLUGS)[number]

export type LegalDocument = {
  slug: LegalDocumentSlug
  requestedLocale: Locale
  sourceLocale: Locale
  title: string
  colophonHtml: string
  html: string
}
