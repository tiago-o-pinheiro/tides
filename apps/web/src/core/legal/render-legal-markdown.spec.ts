import { describe, expect, it } from 'vitest'
import { renderLegalColophon, renderLegalMarkdown } from './render-legal-markdown'

describe('[renderLegalMarkdown]', () => {
  it('Given section headings, should slug them so a lawyer can deep-link a clause', () => {
    const html = renderLegalMarkdown('## 1. Who we are\n\n### 1.1 Contact\n')

    expect(html).toContain('<h2 id="1-who-we-are">')
    expect(html).toContain('<h3 id="1-1-contact">')
  })

  it('Given an h1 or h4, should leave it unslugged', () => {
    expect(renderLegalMarkdown('#### Detail\n')).toContain('<h4>Detail</h4>')
  })

  it('Given an external link, should add rel="noopener"', () => {
    const html = renderLegalMarkdown('[Open Meteo](https://open-meteo.com)')

    expect(html).toContain('rel="noopener"')
  })

  it('Given an in-document anchor, should not add rel="noopener"', () => {
    expect(renderLegalMarkdown('[see below](#1-who-we-are)')).not.toContain('noopener')
  })

  it('Given raw HTML in the source, should drop it rather than pass it through', () => {
    const html = renderLegalMarkdown('<script>alert(1)</script>\n\nText.\n')

    expect(html).not.toContain('<script>')
    expect(html).toContain('Text.')
  })

  it('Given a list, should preserve its explicit semantic role for Safari and VoiceOver', () => {
    const html = renderLegalMarkdown('- One\n- Two\n')

    expect(html).toContain('<ul role="list">')
    expect(html.match(/<li>/g)).toHaveLength(2)
  })
})

describe('[renderLegalColophon]', () => {
  it('Given colophon lines, should break them without wrapping them in a paragraph', () => {
    const html = renderLegalColophon('**Version:** 0.3.1\n**Contact:** hello@example.com')

    expect(html).toContain('<br>')
    expect(html).not.toContain('<p>')
    expect(html).toContain('<strong>Version:</strong>')
  })
})

describe('[renderLegalMarkdown] brand name and tables', () => {
  it('Given the brand in running text, should mark it as not to be translated', () => {
    const html = renderLegalMarkdown('Tides keeps your journal.')

    expect(html).toContain('<span translate="no">Tides</span> keeps your journal.')
  })

  it('Given a table, should wrap it in a scroller that can take keyboard focus', () => {
    const html = renderLegalMarkdown('| A | B |\n| - | - |\n| 1 | 2 |\n')

    expect(html).toMatch(/^<div class="legal-table-scroll" tabindex="0"><table>[\s\S]*<\/table>\n?<\/div>/)
  })

  it('Given text with markup characters, should keep them escaped', () => {
    expect(renderLegalMarkdown('Tides & "friends" <b>')).toContain('&amp; &quot;friends&quot;')
  })
})
