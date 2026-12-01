import { describe, expect, it } from 'vitest'
import { quoteForLine } from './quote-for-line'

describe('[quoteForLine]', () => {
  it('Given a quote ending in a full stop in Spanish or Portuguese, should drop that one stop', () => {
    expect(quoteForLine('Hacía días que no me reía tanto.', 'es')).toBe('Hacía días que no me reía tanto')
    expect(quoteForLine('Fazia dias que eu não ria assim.', 'pt-br')).toBe('Fazia dias que eu não ria assim')
  })

  it.each(['¿Y ahora qué?', 'Qué alivio!', 'No sé…', 'Quizá...'])(
    'Given a quote ending in «%s», should keep it whole',
    (quote) => {
      expect(quoteForLine(quote, 'es')).toBe(quote)
    },
  )

  it('Given English, should keep the full stop because its frame carries no closing period', () => {
    expect(quoteForLine('A long walk.', 'en')).toBe('A long walk.')
  })
})
