import { describe, expect, it } from 'vitest'
import { translations as ptBr } from './pt-br'

const ASPECT_PREFIX = 'notice.sky.contact.aspect.'
const PRESSURE_VARIANTS = /^notice\.pressure\.(falling|rising)\.v[23]$/

const secondClauses = (entries: [string, string][]): string[] =>
  entries.map(([key, value]) => {
    const sentences = value.split(/(?<=\.)\s+/)
    expect(sentences, key).toHaveLength(2)
    expect(sentences[1], key).toMatch(/\b(talvez|pode|podem)\b/i)
    return sentences[1]!
  })

describe('[PT-BR Notice] context remains an invitation', () => {
  it('should give every aspect-contact a distinct uncertain human reading after the sky fact', () => {
    const entries = Object.entries(ptBr).filter(([key]) => key.startsWith(ASPECT_PREFIX))
    expect(entries).toHaveLength(10)

    const invitations = secondClauses(entries)
    expect(new Set(invitations).size).toBe(invitations.length)
  })

  it('should leave room for varied personal experience in the four pressure variants', () => {
    const entries = Object.entries(ptBr).filter(([key]) => PRESSURE_VARIANTS.test(key))
    expect(entries).toHaveLength(4)

    const invitations = secondClauses(entries)
    expect(new Set(invitations).size).toBe(invitations.length)
  })
})
