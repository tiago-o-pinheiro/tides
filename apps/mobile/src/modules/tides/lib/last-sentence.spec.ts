import { describe, expect, it } from 'vitest'
import { lastSentenceOf } from './last-sentence'

describe('[lastSentenceOf]', () => {
  it('Given the entry the design quotes, should return its last sentence with its own full stop', () => {
    expect(
      lastSentenceOf('Paseo largo con Bruno por el parque. Hacía días que no me reía tanto.'),
    ).toBe('Hacía días que no me reía tanto.')
  })

  it('Given a text that trails off, should keep the person\'s own ellipsis', () => {
    expect(
      lastSentenceOf(
        'Mi hermana me ha escrito otra vez y no le he contestado. Lo raro es que no estoy enfadada con ella…',
      ),
    ).toBe('Lo raro es que no estoy enfadada con ella…')
  })

  it('Given a single sentence with no terminator, should return all of it', () => {
    expect(lastSentenceOf('  cansada pero tranquila  ')).toBe('cansada pero tranquila')
  })

  it('Given several paragraphs, should quote the last sentence of the last one', () => {
    expect(lastSentenceOf('Primero esto.\n\nLuego aquello. Y al final, calma.')).toBe(
      'Y al final, calma.',
    )
  })

  it('Given a line break with no terminator before it, should never join two lines into one quote', () => {
    expect(lastSentenceOf('hoy fue largo\nno sé por qué')).toBe('no sé por qué')
  })

  it('Given an abbreviation inside the last sentence, should not split it there', () => {
    expect(lastSentenceOf('Fui al médico. Hablé con la Dra. Ruiz y salí mejor.')).toBe(
      'Hablé con la Dra. Ruiz y salí mejor.',
    )
  })

  it('Given a question or an exclamation, should keep its own marks', () => {
    expect(lastSentenceOf('No dormí bien. ¿Por qué siempre a mí?')).toBe('¿Por qué siempre a mí?')
  })

  it('Given trailing punctuation with no words after the last sentence, should skip it', () => {
    expect(lastSentenceOf('Me quedé en casa.\n…')).toBe('Me quedé en casa.')
  })

  it('Given runs of spaces or tabs inside a sentence, should collapse them to one space', () => {
    expect(lastSentenceOf('Algo  pasó\t hoy.')).toBe('Algo pasó hoy.')
  })

  it('Given an empty or blank reflection, should have nothing to quote', () => {
    expect(lastSentenceOf('')).toBeNull()
    expect(lastSentenceOf('   \n  ')).toBeNull()
  })
})
