import { describe, expect, it } from 'vitest'
import { cannedReplyLine } from './_canned-reply-line'

const REPLY_IDS = Array.from({ length: 60 }, (_, index) => `clx${index.toString(36)}9f3a${(index * 7919).toString(16)}`)

const FIRST_TURN_LINES = {
  es: [
    'Lo que has escrito queda guardado con lo de hoy.',
    'Tus palabras también quedan guardadas aquí.',
    'Esto queda guardado junto a lo que has escrito hoy.',
  ],
  'pt-br': [
    'O que você escreveu fica guardado aqui.',
    'Suas palavras ficam salvas com o que você escreveu hoje.',
    'Essas palavras também ficam guardadas por aqui.',
  ],
  en: [
    "What you wrote is saved with today’s entry.",
    'Your words are saved here, too.',
    'This stays here, saved with what you wrote today.',
  ],
} as const

describe('[cannedReplyLine]', () => {
  it.each(['es', 'pt-br', 'en'] as const)('Given many reply ids in %s, should use exactly the three calm lines and all of them', (locale) => {
    const lines = new Set(REPLY_IDS.map((id) => cannedReplyLine(1, locale, id)))

    expect([...lines].sort()).toEqual([...FIRST_TURN_LINES[locale]].sort())
  })

  it('Given the same reply id, should always pick the same line', () => {
    for (const id of REPLY_IDS) {
      expect(cannedReplyLine(1, 'es', id)).toBe(cannedReplyLine(1, 'es', id))
    }
  })

  it('Given the same reply id in two locales, should pick the same position in each', () => {
    for (const id of REPLY_IDS) {
      const position = FIRST_TURN_LINES.es.indexOf(cannedReplyLine(1, 'es', id) as never)
      expect(FIRST_TURN_LINES['pt-br'][position]).toBe(cannedReplyLine(1, 'pt-br', id))
      expect(FIRST_TURN_LINES.en[position]).toBe(cannedReplyLine(1, 'en', id))
    }
  })

  it('Given turn 2 or later, should give the closing line whatever the reply id', () => {
    for (const id of REPLY_IDS.slice(0, 10)) {
      expect(cannedReplyLine(2, 'es', id)).toBe('Queda escrito.')
      expect(cannedReplyLine(3, 'pt-br', id)).toBe('Fica registrado.')
    }
  })

  it('Given any first-turn line, should never say the answer failed', () => {
    for (const locale of ['es', 'pt-br', 'en'] as const) {
      for (const line of FIRST_TURN_LINES[locale]) expect(line).not.toMatch(/no he podido|não consegui|couldn.t/iu)
    }
  })
})
