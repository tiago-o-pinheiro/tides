import { describe, expect, it } from 'vitest'
import { readingMinutes } from './reading-minutes'

const words = (count: number): string => Array.from({ length: count }, () => 'word').join(' ')

describe('[readingMinutes]', () => {
  it('Given an empty body, should read as one minute', () => {
    expect(readingMinutes('')).toBe(1)
  })

  it('Given a short body, should never fall below one minute', () => {
    expect(readingMinutes(words(40))).toBe(1)
  })

  it('Given 200 words a minute, should round to the nearest minute', () => {
    expect(readingMinutes(words(400))).toBe(2)
    expect(readingMinutes(words(540))).toBe(3)
    expect(readingMinutes(words(499))).toBe(2)
  })

  it('Given paragraphs and extra whitespace, should count words only', () => {
    expect(readingMinutes(`${words(200)}\n\n  ${words(200)}  `)).toBe(2)
  })
})
