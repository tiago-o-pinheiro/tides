import { describe, expect, it } from 'vitest'
import { initialOf } from './initial-of'

describe('[initialOf]', () => {
  it('Given a lower-case name, should return its first letter upper-cased', () => {
    expect(initialOf('mara')).toBe('M')
  })

  it('Given surrounding whitespace, should trim before taking the first grapheme', () => {
    expect(initialOf('  ángela ')).toBe('Á')
  })

  it('Given an astral first character, should keep the whole code point', () => {
    expect(initialOf('😀 sol')).toBe('😀')
  })

  it('Given empty, blank or missing names, should return an empty string', () => {
    expect(initialOf('')).toBe('')
    expect(initialOf('   ')).toBe('')
    expect(initialOf(null)).toBe('')
    expect(initialOf(undefined)).toBe('')
  })
})
