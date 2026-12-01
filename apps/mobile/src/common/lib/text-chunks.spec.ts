import { describe, expect, it } from 'vitest'
import { chunksOf } from './text-chunks'

describe('[chunksOf]', () => {
  it('Given a sentence, should keep every character including the whitespace', () => {
    const text = 'the reflection is forming'

    expect(chunksOf(text).map((chunk) => chunk.text).join('')).toBe(text)
  })

  it('Given a sentence, should break between words only', () => {
    expect(chunksOf('a bc d').map((chunk) => chunk.text)).toEqual(['a', ' ', 'bc', ' ', 'd'])
  })

  it('Given a chunk, should place it at its character midpoint as a fraction of the whole', () => {
    const [first, space, second] = chunksOf('ab cd')

    expect(first?.u).toBeCloseTo(1 / 5, 10)
    expect(space?.u).toBeCloseTo(2.5 / 5, 10)
    expect(second?.u).toBeCloseTo(4 / 5, 10)
  })

  it('Given accented and multi-byte prose, should still cover the whole string', () => {
    const text = 'la reflexión va tomando forma'

    expect(chunksOf(text).map((chunk) => chunk.text).join('')).toBe(text)
  })

  it('Given an empty string, should produce no chunks', () => {
    expect(chunksOf('')).toEqual([])
  })
})
