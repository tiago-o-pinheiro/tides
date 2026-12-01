import { describe, expect, it } from 'vitest'
import { insertSpokenWords } from './insert-spoken-words'

describe('[insertSpokenWords]', () => {
  it('Given an empty note, should put the words in as they are', () => {
    expect(insertSpokenWords('', 'hoy fue largo', 5000)).toEqual({ note: 'hoy fue largo', overflowed: false })
  })

  it('Given a note, should join with one space and rewrite nothing', () => {
    expect(insertSpokenWords('Barrí el pasillo.', 'Luego me senté.', 5000)).toEqual({
      note: 'Barrí el pasillo. Luego me senté.',
      overflowed: false,
    })
  })

  it('Given a note already ending in whitespace, should not add another', () => {
    expect(insertSpokenWords('Uno.\n', 'Dos.', 5000).note).toBe('Uno.\nDos.')
    expect(insertSpokenWords('Uno. ', 'Dos.', 5000).note).toBe('Uno. Dos.')
  })

  it('Given the words with their own capitalisation and punctuation, should keep them exactly', () => {
    expect(insertSpokenWords('a', 'NO sé, quizá... Sí?', 5000).note).toBe('a NO sé, quizá... Sí?')
  })

  it('Given surrounding whitespace on the transcript only, should trim the transcript', () => {
    expect(insertSpokenWords('x', '  hola  ', 5000).note).toBe('x hola')
  })

  it('Given empty words, should change nothing', () => {
    expect(insertSpokenWords('x', '   ', 5000)).toEqual({ note: 'x', overflowed: false })
  })

  it('Given words that fit exactly, should insert all of them', () => {
    expect(insertSpokenWords('abc', 'de fg', 9)).toEqual({ note: 'abc de fg', overflowed: false })
  })

  it('Given words that run past the limit, should insert every one of them and flag the overflow', () => {
    expect(insertSpokenWords('abc', 'one two three', 12)).toEqual({ note: 'abc one two three', overflowed: true })
  })

  it('Given a single word longer than the room, should still insert it whole', () => {
    expect(insertSpokenWords('abc', 'extraordinarily', 8)).toEqual({ note: 'abc extraordinarily', overflowed: true })
  })

  it('Given a full page, should still add the words after it', () => {
    expect(insertSpokenWords('x'.repeat(5000), 'more', 5000)).toEqual({ note: `${'x'.repeat(5000)} more`, overflowed: true })
  })

  it('Given a long transcript, should keep every word of it', () => {
    const spoken = Array.from({ length: 2000 }, () => 'palabra').join(' ')
    const result = insertSpokenWords('inicio', spoken, 5000)

    expect(result.note).toBe(`inicio ${spoken}`)
    expect(result.overflowed).toBe(true)
  })
})
