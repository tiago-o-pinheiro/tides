import { describe, expect, it } from 'vitest'
import { readingWhenWords } from './reading-when-words'

const THURSDAY = 4

describe('[readingWhenWords]', () => {
  it.each([
    [1, 'ayer'],
    [2, 'anteayer'],
    [3, 'hace 3 días'],
    [6, 'hace 6 días'],
    [7, 'el jueves pasado'],
    [8, 'hace una semana'],
    [10, 'hace una semana'],
    [11, 'hace dos semanas'],
    [17, 'hace dos semanas'],
    [18, 'hace tres semanas'],
    [24, 'hace tres semanas'],
    [25, 'hace un mes'],
    [45, 'hace un mes'],
    [46, 'hace más de un mes'],
    [60, 'hace más de un mes'],
  ])('Given %i days ago in Spanish, should say "%s"', (days, words) => {
    expect(readingWhenWords(days, THURSDAY, 'es')).toBe(words)
  })

  it('Given the same day, should say today in each locale', () => {
    expect(readingWhenWords(0, THURSDAY, 'es')).toBe('hoy')
    expect(readingWhenWords(0, THURSDAY, 'pt-br')).toBe('hoje')
    expect(readingWhenWords(0, THURSDAY, 'en')).toBe('earlier today')
  })

  it('Given the same weekday a week back, should name it in each locale with its own agreement', () => {
    expect(readingWhenWords(7, THURSDAY, 'pt-br')).toBe('na quinta passada')
    expect(readingWhenWords(7, 6, 'pt-br')).toBe('no sábado passado')
    expect(readingWhenWords(7, THURSDAY, 'en')).toBe('last Thursday')
  })

  it('Given coarse distances, should never compute a date for the model', () => {
    expect(readingWhenWords(1, THURSDAY, 'pt-br')).toBe('ontem')
    expect(readingWhenWords(21, THURSDAY, 'pt-br')).toBe('há três semanas')
    expect(readingWhenWords(30, THURSDAY, 'en')).toBe('a month ago')
    expect(readingWhenWords(2, THURSDAY, 'en')).toBe('the day before yesterday')
  })
})
