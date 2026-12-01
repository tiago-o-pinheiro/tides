import { describe, expect, it } from 'vitest'
import { stripInternalContent } from './strip-internal-content'

describe('[stripInternalContent]', () => {
  it('Given a working-draft blockquote, should remove the whole block', () => {
    const markdown = [
      '# Title',
      '',
      '---',
      '',
      '> **WORKING DRAFT — not legal advice.**',
      '> Needs a lawyer.',
      '>',
      '> **DRAFT change.** More internal notes.',
      '',
      '---',
      '',
      '## In short',
      '',
      'Readable content.',
    ].join('\n')

    const published = stripInternalContent(markdown)

    expect(published).not.toContain('WORKING DRAFT')
    expect(published).not.toContain('More internal notes')
    expect(published).toContain('Readable content.')
  })

  it('Given a lowercase working-draft blockquote, should remove it too', () => {
    const markdown = ['## Section', '', '> **Working draft — not legal advice.**', '> Internal.'].join(
      '\n',
    )

    expect(stripInternalContent(markdown)).not.toContain('Internal.')
  })

  it('Given an open-questions heading, should drop it and everything after it', () => {
    const markdown = [
      '## 14. Contact',
      '',
      'Reach us here.',
      '',
      '---',
      '',
      '## Open questions for Tiago before publication',
      '',
      '- [ ] Ask the lawyer.',
    ].join('\n')

    const published = stripInternalContent(markdown)

    expect(published).toContain('Reach us here.')
    expect(published).not.toContain('Open questions')
    expect(published).not.toContain('Ask the lawyer.')
  })

  it('Given a removal that orphans two adjacent rules, should keep only one', () => {
    const markdown = [
      '# Title',
      '',
      '---',
      '',
      '> **WORKING DRAFT — x**',
      '',
      '---',
      '',
      '## Body',
    ].join('\n')

    const separatorCount = stripInternalContent(markdown)
      .split('\n')
      .filter((line) => line === '---').length

    expect(separatorCount).toBe(1)
  })

  it('Given a removal that leaves a trailing rule, should drop it', () => {
    const markdown = ['# Title', '', '---', '', '> **WORKING DRAFT — x**', '', '---', ''].join('\n')

    expect(stripInternalContent(markdown)).toBe('# Title\n')
  })

  it('Given a blockquote that is not a working draft, should keep it', () => {
    const markdown = ['## Section', '', '> **Note.** This is user-facing.', '', 'Body.'].join('\n')

    expect(stripInternalContent(markdown)).toContain('This is user-facing.')
  })
})
