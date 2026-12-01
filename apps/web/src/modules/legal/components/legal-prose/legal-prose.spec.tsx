import { readFile } from 'node:fs/promises'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { LegalDocument } from '@/core/legal'
import type { Locale } from '@/core/locale'
import { LegalProse } from './legal-prose'

const ENGLISH_ONLY_NOTE = 'Este documento está en inglés.'

const legalDocumentFrom = (requestedLocale: Locale, sourceLocale: Locale): LegalDocument => ({
  slug: 'terms',
  requestedLocale,
  sourceLocale,
  title: 'Tides — Terms',
  colophonHtml: '<strong>Version:</strong> 1.0',
  html: '<h2 id="in-short">In short</h2>',
})

const markupFor = (requestedLocale: Locale, sourceLocale: Locale) =>
  renderToStaticMarkup(
    <LegalProse
      legalDocument={legalDocumentFrom(requestedLocale, sourceLocale)}
      englishOnlyNote={ENGLISH_ONLY_NOTE}
    />,
  )

describe('[LegalProse]', () => {
  it('Given a document that fell back to English, should tell the reader the contract is not in their language', () => {
    expect(markupFor('es', 'en')).toContain(ENGLISH_ONLY_NOTE)
  })

  it('Given a document served in the requested language, should not claim it is in English', () => {
    expect(markupFor('es', 'es')).not.toContain(ENGLISH_ONLY_NOTE)
  })

  it('Given an English reader, should not show the note for the document they asked for', () => {
    expect(markupFor('en', 'en')).not.toContain(ENGLISH_ONLY_NOTE)
  })

  it('Given a fallback note, should mark it up in the language the note is written in', () => {
    expect(markupFor('pt-br', 'en')).toContain('lang="pt-BR"')
  })

  it('Given any document, should render the title, colophon and body', () => {
    const markup = markupFor('en', 'en')

    expect(markup).toContain('Tides — Terms')
    expect(markup).toContain('<strong>Version:</strong> 1.0')
    expect(markup).toContain('<h2 id="in-short">In short</h2>')
  })

  it('Given decorative unordered-list bullets, should give their generated content an empty spoken alternative', async () => {
    const globalStyles = await readFile(
      new URL('../../../../app/globals.css', import.meta.url),
      'utf8',
    )

    expect(globalStyles).toMatch(/\.legal-prose ul > li::before\s*{[^}]*content: '•' \/ '';/s)
  })
})
