import { describe, expect, it } from 'vitest'
import { replyRetryHint } from './reply-retry-hint'

const raw = (text: string): string => JSON.stringify({ text })

describe('[replyRetryHint]', () => {
  it('Given a purpose the reply never stated, should name the purpose', () => {
    const hint = replyRetryHint(raw('Necesitas unos días para devolver la caja.'), 'es', 'Voy a devolver la caja.', 'Necesito unos días.')
    expect(hint).toContain('Your previous answer was rejected: it added a purpose that Reply now did not state')
    expect(hint).toContain('Write a new answer.')
  })

  it('Given an assigned gender, should say so', () => {
    expect(replyRetryHint(raw('Estás agotada esta semana.'), 'es', 'Estoy agotada.', 'Falta lo de las cifras.')).toContain('assigned the reader a gender')
  })

  it('Given a corrected claim kept, should say so', () => {
    const hint = replyRetryHint(
      raw('Hablar encima conecta con que Andrés no te escucha.'),
      'es',
      'Discutí con Andrés. Me quedé con la sensación de que no me escucha.',
      'No es que no me escuche, es que habla encima.',
    )
    expect(hint).toContain('kept a claim the person corrected')
  })

  it('Given unsupported words, a name, a number or a meta word, should name each kind', () => {
    expect(replyRetryHint(raw('Necesitas ahorros y viajes.'), 'es', 'Quiero tiempo.', 'Necesito tiempo.')).toContain('words that are in neither text')
    expect(replyRetryHint(raw('Hablar con Marta ahora.'), 'es', 'Quiero hablar.', 'Hablar ahora.')).toContain('a name that is in neither text')
    expect(replyRetryHint(raw('Son tres años.'), 'es', 'Quiero tiempo.', 'Son dos años.')).toContain('a number that is in neither text')
    expect(replyRetryHint(raw('Como mencionas, necesitas tiempo.'), 'es', 'Quiero tiempo.', 'Necesito tiempo.')).toContain('spoke about the writing')
  })

  it('Given several failures, should list each reason once', () => {
    const hint = replyRetryHint(raw('¿Estás agotada y necesitas ahorros y viajes?'), 'es', 'Estoy agotada.', 'Necesito tiempo.')
    expect(hint?.split(';').length).toBeGreaterThanOrEqual(2)
  })

  it('Given a valid answer, malformed JSON or a missing text, should give no hint', () => {
    expect(replyRetryHint(raw('Necesitas un par de meses más.'), 'es', '', 'Necesito un par de meses más.')).toBeNull()
    expect(replyRetryHint('nope', 'es', '', '')).toBeNull()
    expect(replyRetryHint(JSON.stringify({ other: 1 }), 'es', '', '')).toBeNull()
  })
})
