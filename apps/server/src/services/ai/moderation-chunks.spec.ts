import { describe, expect, it } from 'vitest'
import { REFLECTION_MAX_LENGTH } from '@tides/models'
import { MODERATION_CHUNK_MAX_LENGTH, moderationChunks } from './moderation-chunks'

const LEGACY_LENGTH_TEXT = 'Hoy fue un día tranquilo. '.repeat(19).slice(0, 500)
const LONGEST_TEXT = 'Hoy acepté otra vez para no tener la conversación, y luego me enfadé conmigo. '
  .repeat(70)
  .slice(0, REFLECTION_MAX_LENGTH)

describe('[moderationChunks]', () => {
  it.each([
    ['an empty reflection', ''],
    ['a reflection a shipped build could send', LEGACY_LENGTH_TEXT],
    ['a reflection exactly at the chunk limit', 'a'.repeat(MODERATION_CHUNK_MAX_LENGTH)],
  ])('Given %s, should screen it as one input', (_label, text) => {
    expect(moderationChunks(text)).toEqual([text])
  })

  it('Given the longest reflection, should split it into inputs under the limit that rebuild it exactly', () => {
    const chunks = moderationChunks(LONGEST_TEXT)

    expect(chunks.length).toBe(3)
    expect(chunks.join('')).toBe(LONGEST_TEXT)
    for (const chunk of chunks) expect(chunk.length).toBeLessThanOrEqual(MODERATION_CHUNK_MAX_LENGTH)
  })

  it('Given prose with sentences, should cut each input where a sentence ends', () => {
    const chunks = moderationChunks(LONGEST_TEXT)

    for (const chunk of chunks.slice(0, -1)) expect(chunk).toMatch(/[.!?…]\s$/)
  })

  it('Given one unbroken run of words, should still cut between words', () => {
    const text = 'palabra '.repeat(400)

    const chunks = moderationChunks(text)

    expect(chunks.join('')).toBe(text)
    for (const chunk of chunks.slice(0, -1)) expect(chunk.endsWith(' ')).toBe(true)
  })

  it('Given text with no spaces and an emoji on the cut, should never split the surrogate pair', () => {
    const text = `${'a'.repeat(MODERATION_CHUNK_MAX_LENGTH - 1)}🌙${'b'.repeat(500)}`

    const [first, second] = moderationChunks(text)

    expect(first).toBe('a'.repeat(MODERATION_CHUNK_MAX_LENGTH - 1))
    expect(second?.startsWith('🌙')).toBe(true)
  })
})
