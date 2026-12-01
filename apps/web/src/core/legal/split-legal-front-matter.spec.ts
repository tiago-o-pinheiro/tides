import { describe, expect, it } from 'vitest'
import { splitLegalFrontMatter } from './split-legal-front-matter'

const SOURCE = [
  '# Tides — Privacy Policy',
  '',
  '**Last updated:** 2026-07-24',
  '**Version:** 0.3.1',
  '**Contact:** hello@example.com',
  '',
  '---',
  '',
  '## In short',
  '',
  'A sentence.',
  '',
].join('\n')

describe('[splitLegalFrontMatter]', () => {
  it('Given a legal source, should lift the title out of the prose', () => {
    expect(splitLegalFrontMatter(SOURCE).title).toBe('Tides — Privacy Policy')
  })

  it('Given a legal source, should keep the colophon lines together and out of the body', () => {
    const { colophonMarkdown, bodyMarkdown } = splitLegalFrontMatter(SOURCE)

    expect(colophonMarkdown).toBe(
      ['**Last updated:** 2026-07-24', '**Version:** 0.3.1', '**Contact:** hello@example.com'].join(
        '\n',
      ),
    )
    expect(bodyMarkdown).not.toContain('Last updated')
  })

  it('Given a leading thematic break, should drop it so the body opens on its first heading', () => {
    expect(splitLegalFrontMatter(SOURCE).bodyMarkdown.startsWith('## In short')).toBe(true)
  })

  it('Given a source with no title, should return the whole document as the body', () => {
    const markdown = '## Only a section\n\nText.\n'

    expect(splitLegalFrontMatter(markdown)).toEqual({
      title: '',
      colophonMarkdown: '',
      bodyMarkdown: markdown,
    })
  })
})
