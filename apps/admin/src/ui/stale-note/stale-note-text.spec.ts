import { describe, expect, it } from 'vitest'
import { staleNoteText } from './stale-note-text'

describe('[stale note]', () => {
  it('Given cached data after a failed refresh, should say when the shown data is from', () => {
    const now = new Date(2026, 9, 19, 15, 0)
    expect(staleNoteText(new Date(2026, 9, 19, 14, 32).toISOString(), now)).toBe(
      'Showing data from 14:32. The last refresh failed.',
    )
  })

  it('Given no known sync time, should still say the refresh failed', () => {
    expect(staleNoteText(null, new Date())).toBe('The last refresh failed.')
  })
})
