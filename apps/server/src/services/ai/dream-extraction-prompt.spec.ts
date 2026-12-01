import { createHash } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { buildExtractionPrompt } from './build-extraction-prompt'
import { moderationChunks, MODERATION_CHUNK_MAX_LENGTH } from './moderation-chunks'
import { DREAM_TEXT_MAX_LENGTH } from '@tides/models'
import { SURFACE_EFFORT, SURFACE_FAMILY } from './effort'
describe('dream extraction framing', () => {
  it('keeps the established day message byte-identical', () => {
    const day = buildExtractionPrompt({
      descriptor: 'calm',
      intensity: 2,
      reflection: '  I saw Ana.  ',
      writtenIn: 'es',
      entryLabels: { knownNames: ['Ana', 'Lisboa'] },
    })
    expect(day).toBe(
      'They write in: Spanish (es-ES)\nWord the user picked: "calm" — felt a little (2 of 5)\nTheir reflection: "I saw Ana."\nNames they already use: Ana; Lisboa',
    )
    expect(createHash('sha256').update(day).digest('hex')).toBe(
      '504212e93edfa844d3fcce221eb0f2496bcad84f9f448eed07c59aeffaf36e7e',
    )
  })
  it.each(['es', 'pt-br', 'en'] as const)(
    'sends only dream text, word, language and at most 40 forms in %s',
    (writtenIn) => {
      const prompt = buildExtractionPrompt({
        kind: 'dream',
        text: 'Ana was by the river.',
        descriptor: 'quiet',
        writtenIn,
        entryLabels: { knownNames: Array.from({ length: 45 }, (_, i) => `Name${i}`) },
      })
      expect(prompt).toContain('This entry recounts a dream.')
      expect(prompt).toContain('Their reflection: "Ana was by the river."')
      expect(prompt).toContain('Name39')
      expect(prompt).not.toContain('Name40')
      expect(prompt).not.toMatch(/intensity|coordinates|birth|capturedAt|2026| — /i)
    },
  )
  it('screens the complete maximum-length dream in bounded, lossless moderation chunks', () => {
    const text = 'No sonho, havia água e luz. '.repeat(220).slice(0, DREAM_TEXT_MAX_LENGTH)
    const chunks = moderationChunks(text)
    expect(text).toHaveLength(5000)
    expect(chunks.length).toBeGreaterThan(1)
    expect(chunks.join('')).toBe(text)
    for (const chunk of chunks)
      expect(chunk.length).toBeLessThanOrEqual(MODERATION_CHUNK_MAX_LENGTH)
  })
  it('uses the configured light effort and memory family', () => {
    expect(SURFACE_EFFORT['memory-dream']).toBe('light')
    expect(SURFACE_FAMILY['memory-dream']).toBe('memory')
  })
})
