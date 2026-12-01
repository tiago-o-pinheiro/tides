import { describe, expect, it } from 'vitest'
import { parseReplyJson } from './parse-reply-json'

const OPTIONS = {
  locale: 'es' as const,
  entry: 'Hoy he hablado con mi hermana sobre la casa.',
  replyNow: 'Fue por la casa de Girona, con Marta.',
}

const json = (text: unknown) => JSON.stringify({ text })

describe('[parseReplyJson]', () => {
  it('Given a Spanish text, should serve it trimmed', () => {
    expect(parseReplyJson(json('  La casa de Girona, con Marta.  '), OPTIONS)).toBe('La casa de Girona, con Marta.')
  })

  it.each([
    ['a question mark', 'La casa de Girona. ¿Con quién hablaste?'],
    ['an inverted question mark', 'La casa de Girona. ¿con Marta'],
  ])('Given a text with %s, should be invalid', (_label, text) => {
    expect(parseReplyJson(json(text), OPTIONS)).toBeNull()
  })

  it('Given a hedged reply and a text that makes it a decision, should be invalid', () => {
    const replyNow = 'Creo que le escribiré a Nuria por las llaves.'
    expect(parseReplyJson(json('Has decidido escribirle a Nuria por las llaves.'), { ...OPTIONS, replyNow })).toBeNull()
  })

  it('Given a text that opens with a verb about their writing, should be invalid', () => {
    expect(parseReplyJson(json('Dices que fue por la casa de Girona.'), OPTIONS)).toBeNull()
  })

  it('Given a gendered reflexive about the person, should be invalid', () => {
    expect(parseReplyJson(json('Lo terminas tú misma, con Marta.'), OPTIONS)).toBeNull()
  })

  it('Given a text carrying another locale closing, should be invalid', () => {
    expect(
      parseReplyJson(json('Então é a Marta, antes da reunião. Queda escrito.'), {
        locale: 'pt-br',
        entry: 'Hoje falei com a Marta sobre a reunião.',
        replyNow: 'É a Marta, antes da reunião.',
      }),
    ).toBeNull()
    expect(
      parseReplyJson(json("So it's Marta, before the meeting. Fica registrado."), {
        locale: 'en',
        entry: 'I spoke with Marta about the meeting today.',
        replyNow: "It's Marta, before the meeting.",
      }),
    ).toBeNull()
  })

  it('Given a reply in another language than the entry, should be invalid', () => {
    expect(
      parseReplyJson(json('The meeting was with the team and they were all there after the call.'), OPTIONS),
    ).toBeNull()
  })

  it.each([
    ['not JSON', 'hola'],
    ['an array', '[]'],
    ['the two-key shape', JSON.stringify({ text: 'Hola', question: null })],
    ['a missing text key', JSON.stringify({ reply: 'Hola' })],
    ['a non-string text', json(4)],
    ['an empty text', json('   ')],
    ['an overlong text', json('a'.repeat(701))],
  ])('Given %s, should be invalid', (_label, raw) => {
    expect(parseReplyJson(raw, OPTIONS)).toBeNull()
  })

  it('Given a good day, should serve the text as written', () => {
    expect(
      parseReplyJson(json('Las dalias estaban abiertas y has visto una tortuga junto al estanque.'), {
        locale: 'es',
        entry: 'Hoy he pasado la mañana en el jardín botánico.',
        replyNow: 'Las dalias estaban abiertas y he visto una tortuga junto al estanque. Ha sido un buen día.',
      }),
    ).toBe('Las dalias estaban abiertas y has visto una tortuga junto al estanque.')
  })

  describe('language of the answer itself', () => {
    const EN = {
      locale: 'en' as const,
      entry: 'My friend Tom left without saying goodbye. I watched him pack his things from the window.',
      replyNow: 'Le habría dicho que siento lo de la última discusión. Nada más.',
    }

    it.each([
      'Le habrías dicho que sientes lo de la última discusión, nada más.',
      'Le habrías dicho que sientes lo de la última discusión. Nada más.',
      'Habrías dicho a Tom que lo sientes por la última discusión y nada más.',
    ])('Given an English entry and the Spanish answer %j, should be invalid', (text) => {
      expect(parseReplyJson(json(text), EN)).toBeNull()
    })

    it('Given an English answer quoting a Spanish word the person used, should be valid', () => {
      expect(parseReplyJson(json('You would have told him you are sorry about the last «discusión». Nothing more.'), {
        ...EN, replyNow: 'I would have told him I am sorry about the last «discusión». Nothing more.',
      })).toBe(
        'You would have told him you are sorry about the last «discusión». Nothing more.',
      )
    })

    it('Given a Spanish entry written in Spanish and a Spanish answer, should be valid', () => {
      expect(
        parseReplyJson(json('Le habrías dicho que sientes lo de la última discusión.'), {
          locale: 'es',
          entry: 'Mi amigo Tomás se fue sin despedirse y lo vi recoger sus cosas desde la ventana.',
          replyNow: 'Le habría dicho que siento lo de la última discusión.',
        }),
      ).toBe('Le habrías dicho que sientes lo de la última discusión.')
    })

    it('Given a Portuguese answer containing a Spanish name, should be valid', () => {
      expect(
        parseReplyJson(json('Você falou com a Juan de la Peña sobre a reunião de ontem.'), {
          locale: 'pt-br',
          entry: 'Hoje falei com o Juan de la Peña sobre a reunião.',
          replyNow: 'Foi sobre a reunião de ontem.',
        }),
      ).toBe('Você falou com a Juan de la Peña sobre a reunião de ontem.')
    })
  })
})
