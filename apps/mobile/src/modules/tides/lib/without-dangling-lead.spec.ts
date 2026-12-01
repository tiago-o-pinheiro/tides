import { describe, expect, it } from 'vitest'
import { withoutDanglingLead } from './without-dangling-lead'

describe('[withoutDanglingLead]', () => {
  it.each([
    ['es', 'Hace tres semanas:', '«No sé qué hacer.»'],
    ['pt-br', 'Há três semanas:', '“Não sei o que fazer.”'],
    ['en', 'Three weeks ago:', '“I do not know what to do.”'],
  ])('Given the old %s shape, should end on the last complete sentence before the lead', (_locale, lead, quote) => {
    const body = [`Algo pesa. Sigue ahí, la tristeza. ${lead}`, quote, 'Otra cosa.', '¿Qué dirías?'].join('\n\n')
    expect(withoutDanglingLead(body)).toBe(
      ['Algo pesa. Sigue ahí, la tristeza.', 'Otra cosa.', '¿Qué dirías?'].join('\n\n'),
    )
  })

  it('Given a lead that is the whole paragraph, should drop the paragraph and its quote', () => {
    expect(withoutDanglingLead(['Primero.', 'Hace dos semanas:', '«Cita.»', 'Fin.'].join('\n\n'))).toBe(
      ['Primero.', 'Fin.'].join('\n\n'),
    )
  })

  it('Given the new shape with lead and quote together, should leave the body untouched', () => {
    const body = ['Primero.', 'Hace dos semanas: «Cita.»', 'Fin.'].join('\n\n')
    expect(withoutDanglingLead(body)).toBe(body)
  })

  it('Given a body with no lead, should leave it untouched', () => {
    expect(withoutDanglingLead('Una frase. Otra.')).toBe('Una frase. Otra.')
  })

  it('Given a colon that does not lead into a quote, should leave it untouched', () => {
    const body = ['Esto:', 'sigue sin comillas.'].join('\n\n')
    expect(withoutDanglingLead(body)).toBe(body)
  })

  it.each([
    ['es', 'Dijiste «Puedo intentarlo.»', 'Hace tres semanas:', '«Cita.»'],
    ['pt-br', 'Você disse “Posso tentar.”', 'Há três semanas:', '“Cita.”'],
    ['en', 'You said “I can try.”', 'Three weeks ago:', '“Quote.”'],
    ['straight quotes', 'You said "I can try."', 'Three weeks ago:', '"Quote."'],
    ['closing parenthesis', 'It was hard (I can try.)', 'Three weeks ago:', '“Quote.”'],
    ['repeated closers', 'You said (“I can try.”)', 'Three weeks ago:', '“Quote.”'],
  ])('Given a closing mark after the sentence end (%s), should keep that sentence with its closing mark', (_name, kept, lead, quote) => {
    const body = [`${kept} ${lead}`, quote, 'Fin.'].join('\n\n')
    expect(withoutDanglingLead(body)).toBe([kept, 'Fin.'].join('\n\n'))
  })

  it('Given no complete sentence before the lead, should still drop the paragraph', () => {
    expect(withoutDanglingLead(['Sin punto previo, hace tres semanas:', '«Cita.»', 'Fin.'].join('\n\n'))).toBe('Fin.')
  })
})
