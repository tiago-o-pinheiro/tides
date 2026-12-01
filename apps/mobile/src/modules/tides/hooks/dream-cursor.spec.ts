import { describe, expect, it } from 'vitest'
import { dreamCursorAfter } from './dream-cursor'

describe('[dreamCursorAfter]', () => {
  it('Given a dream, should match the base64url cursor the server decodes', () => {
    const expected = Buffer.from(
      JSON.stringify({ version: 1, userId: 'user-1', localDayKey: '2026-10-08', id: 'dream-9' }),
    ).toString('base64url')

    expect(dreamCursorAfter('user-1', { localDayKey: '2026-10-08', id: 'dream-9' })).toBe(expected)
  })

  it('Given ids of every remainder length, should still match the server encoding', () => {
    for (const id of ['a', 'ab', 'abc', 'abcd']) {
      const expected = Buffer.from(
        JSON.stringify({ version: 1, userId: 'u', localDayKey: '2026-01-01', id }),
      ).toString('base64url')

      expect(dreamCursorAfter('u', { localDayKey: '2026-01-01', id })).toBe(expected)
    }
  })
})
