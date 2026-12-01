import { describe, expect, it } from 'vitest'
import { parseEssayFile } from './parse-essay-file'

const file = (header: string, body = 'Fixture body.') => `---\n${header}\n---\n${body}\n`

describe('[parseEssayFile]', () => {
  it('Given a title, tags and a body, should return them trimmed', () => {
    expect(parseEssayFile(file('title: Fixture essay A\ntags: general, mood:sad'))).toEqual({
      ok: true,
      title: 'Fixture essay A',
      tags: ['general', 'mood:sad'],
      body: 'Fixture body.',
    })
  })

  it('Given Windows line endings, should parse the same', () => {
    const crlf = file('title: Fixture essay A\ntags: general').replace(/\n/g, '\r\n')
    expect(parseEssayFile(crlf)).toMatchObject({ ok: true, title: 'Fixture essay A' })
  })

  it.each([
    ['no frontmatter', 'Fixture body.', 'missing opening'],
    ['an unclosed frontmatter', '---\ntitle: Fixture essay A\ntags: general\n', 'missing closing'],
    ['an empty title', file('title:\ntags: general'), 'empty title'],
    ['no title', file('tags: general'), 'empty title'],
    ['no tags', file('title: Fixture essay A'), 'no tags'],
    ['an empty tag list', file('title: Fixture essay A\ntags: , '), 'no tags'],
    ['an unknown tag', file('title: Fixture essay A\ntags: general, mood:angry'), 'unknown tag'],
    ['a dream tag', file('title: Fixture essay A\ntags: dreams'), 'unknown tag'],
    ['a duplicate tag', file('title: Fixture essay A\ntags: general, general'), 'duplicate tag'],
    ['an unknown key', file('title: Fixture essay A\ntags: general\ndate: 2026-01-01'), 'unknown frontmatter key'],
    ['a duplicate key', file('title: A\ntitle: B\ntags: general'), 'duplicate frontmatter key'],
    ['an empty body', file('title: Fixture essay A\ntags: general', '   '), 'empty body'],
  ])('Given %s, should refuse it', (_label, source, reason) => {
    const result = parseEssayFile(source)
    expect(result.ok).toBe(false)
    expect(result.ok === false && result.reason).toContain(reason)
  })
})
