import { describe, expect, it } from 'vitest'
import { findMention, MENTION_SPAN_MAX_CHARS, spanOfMention } from './find-mention'

const REFLECTION =
  'Hoy hablé con mi hermana. Me dijo que está cansada, que el trabajo en la oficina la agota; yo no supe qué decir. Después caminé hasta Girona con la cabeza llena.\nLuego volví a casa.'

describe('[findMention]', () => {
  it('Given different casing, should return the actual substring of the reflection', () => {
    const found = findMention(REFLECTION, 'MI HERMANA')
    expect(found?.text).toBe('mi hermana')
    expect(REFLECTION.slice(found?.start, found?.end)).toBe('mi hermana')
  })

  it('Given words that are absent, should return null', () => {
    expect(findMention(REFLECTION, 'mi madre')).toBeNull()
    expect(findMention(REFLECTION, '   ')).toBeNull()
  })

  it('Given regex metacharacters, should match them literally', () => {
    expect(findMention('Fui a (casa) y volví.', '(casa)')?.text).toBe('(casa)')
    expect(findMention('Fui a casa.', '.*')).toBeNull()
  })
})

describe('[findMention] word boundaries', () => {
  it('Given an NFD word that merely begins with the name, should skip it', () => {
    expect(findMention('Hablé con Anália'.normalize('NFD'), 'Ana')).toBeNull()
    expect(findMention('Hablé con Anália', 'Ana')).toBeNull()
  })

  it('Given a decomposed name in decomposed text, should match it whole', () => {
    const text = 'Vi a José ayer'.normalize('NFD')
    const found = findMention(text, 'José'.normalize('NFD'))
    expect(found?.text).toBe('José'.normalize('NFD'))
  })

  it('Given composed text and a composed needle, should match as before', () => {
    expect(findMention('Vi a José ayer', 'José')?.text).toBe('José')
  })

  it('Given a name that is a substring of another word, should skip it', () => {
    const found = findMention('Hoy fue largo, mañana más. Ana me llamó por la noche.', 'Ana')
    expect(found?.text).toBe('Ana')
    expect(found?.start).toBe(27)
    expect(findMention('See you tomorrow', 'Tom')).toBeNull()
    expect(findMention('una casa nueva', 'Eva')).toBeNull()
    expect(findMention('Hablé con Dani', 'Dan')).toBeNull()
  })

  it('Given accented neighbours, should not match inside the word', () => {
    expect(findMention('Vi a Andrés ayer', 'Andr')).toBeNull()
    expect(findMention('Vi a Andrés ayer', 'Andrés')?.text).toBe('Andrés')
  })

  it('Given apostrophes and hyphens, should match the whole name', () => {
    expect(findMention("Met O'Brien today", "O'Brien")?.text).toBe("O'Brien")
    expect(findMention('Hablé con Jean-Luc', 'Jean-Luc')?.text).toBe('Jean-Luc')
  })

  it('Given a multi-word needle, should match it as a phrase', () => {
    expect(findMention('Llamé a mi hermana.', 'mi hermana')?.text).toBe('mi hermana')
    expect(findMention('Llamé a mi hermanastra.', 'mi hermana')).toBeNull()
  })

  it('Given a needle ending in punctuation, should still match', () => {
    expect(findMention('Fui con Dr. Ruiz', 'Dr.')?.text).toBe('Dr.')
    expect(findMention('Fui con Dr.Ruiz', 'Dr.')?.text).toBe('Dr.')
  })
})

describe('[spanOfMention]', () => {
  it('Given a mention, should return its enclosing sentence', () => {
    const found = findMention(REFLECTION, 'Girona')
    expect(spanOfMention(REFLECTION, found!)).toBe(
      'Después caminé hasta Girona con la cabeza llena.',
    )
  })

  it('Given a sentence over the ceiling, should cut at the clause marks around the mention', () => {
    const long = `${'Palabra '.repeat(40)}, pero con Marta, que llegó tarde, hablé mucho ${'otra '.repeat(40)}.`
    const found = findMention(long, 'Marta')!
    const span = spanOfMention(long, found)
    expect(span).toBe('pero con Marta')
    expect(span.length).toBeLessThanOrEqual(MENTION_SPAN_MAX_CHARS)
  })

  it('Given a clause that is still too long, should keep a window around the mention', () => {
    const long = `${'a '.repeat(200)}Marta${' b'.repeat(200)}`
    const found = findMention(long, 'Marta')!
    const span = spanOfMention(long, found)
    expect(span.length).toBeLessThanOrEqual(MENTION_SPAN_MAX_CHARS)
    expect(span).toContain('Marta')
  })

  it('Given every word of varied reflections, every mention and span is a substring that holds the mention', () => {
    const reflections = [
      REFLECTION,
      'Marta me escribió. ¿Vamos a Girona? No sé… tal vez, tal vez no!\n\nMi hermana duerme.',
      `${'Una frase muy larga, '.repeat(30)}con la oficina dentro, ${'y más cosas; '.repeat(30)}fin.`,
      'Sin puntuación y con mi hermana en medio de todo esto sin parar nunca',
    ]
    for (const reflection of reflections) {
      const words = reflection.split(/\s+/u).filter((word) => word.length > 2)
      for (const word of words) {
        const found = findMention(reflection, word.toUpperCase())
        if (found === null) continue
        const span = spanOfMention(reflection, found)
        expect(reflection.includes(found.text)).toBe(true)
        expect(reflection.includes(span)).toBe(true)
        expect(span.toLowerCase()).toContain(found.text.toLowerCase())
        expect(span.length).toBeLessThanOrEqual(Math.max(MENTION_SPAN_MAX_CHARS, found.text.length))
      }
    }
  })
})
