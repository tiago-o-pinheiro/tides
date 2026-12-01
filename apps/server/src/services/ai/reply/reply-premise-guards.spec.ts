import { describe, expect, it } from 'vitest'
import type { SupportedLocale } from '@tides/translations'
import type { ReplyAnswerPromptInput } from './build-reply-answer-prompt'
import { parseReplyAnswerJson } from './parse-reply-answer-json'
import { replyAnswerEvidenceOf } from './reply-answer-evidence'
import { invalidTextRules } from './reply-guards'

type Situation = {
  entry: string
  reply: string
  question?: string
  earlier?: ReplyAnswerPromptInput['earlier']
}

const turnOneRejects = (locale: SupportedLocale, text: string, s: Situation): boolean =>
  invalidTextRules(text, s.reply, locale, s.entry).length > 0

const turnTwoAnswer = (locale: SupportedLocale, text: string, s: Situation) =>
  parseReplyAnswerJson(
    JSON.stringify({ kind: 'answer', text }),
    locale,
    replyAnswerEvidenceOf({
      locale,
      entry: s.entry,
      reading: { title: '', paragraphs: [], question: s.question ?? null },
      turnOne: { reply: s.reply, answer: null },
      turnTwo: 'Dime qué ves.',
      labels: [],
      earlier: s.earlier ?? [],
      observations: [],
    }),
  )

const rejectedOnBothTurns = (locale: SupportedLocale, text: string, s: Situation): void => {
  expect(turnOneRejects(locale, text, s)).toBe(true)
  expect(turnTwoAnswer(locale, text, s)).toBeNull()
}

const acceptedOnBothTurns = (locale: SupportedLocale, text: string, s: Situation): void => {
  expect(invalidTextRules(text, s.reply, locale, s.entry)).toEqual([])
  expect(turnTwoAnswer(locale, text, s)).toEqual({ kind: 'answer', text })
}

describe('[premise guards] no unmatched content word on either turn', () => {
  const letter = { es: 'La carta está en la mesa.', 'pt-br': 'A carta está na mesa.', en: 'The letter is on the table.' }

  it.each([
    ['es', 'Quemaste la carta.'],
    ['es', 'Siempre dejas la carta en la mesa.'],
    ['pt-br', 'Você queimou a carta.'],
    ['pt-br', 'Você sempre deixa a carta na mesa.'],
    ['en', 'You burned the letter.'],
    ['en', 'You always leave the letter on the table.'],
    ['en', 'You never leave the letter on the table.'],
  ] as const)('Given %s %j, should reject an invented event or recurrence', (locale, text) => {
    rejectedOnBothTurns(locale, text, { entry: letter[locale], reply: 'Sí.' })
  })

  it.each([
    ['es', 'La carta está en la mesa.'],
    ['pt-br', 'A carta está na mesa.'],
    ['en', 'The letter is on the table.'],
  ] as const)('Given the same %s sentence, should keep the faithful one', (locale, text) => {
    acceptedOnBothTurns(locale, text, { entry: letter[locale], reply: 'Sí.' })
  })
})

describe('[premise guards] reviewed equivalences only', () => {
  it.each([
    ['es', 'El coche sigue en la calle.', 'El automóvil sigue en la calle.'],
    ['en', 'The car is still in the street.', 'The automobile is still in the street.'],
    ['pt-br', 'O carro continua na rua.', 'O automóvel continua na rua.'],
    ['es', 'Necesitas tiempo para descansar.', 'Necesito tiempo para reposar.'],
  ] as const)('Given %s %j for %j, should accept the listed pair', (locale, text, evidence) => {
    acceptedOnBothTurns(locale, text, { entry: evidence, reply: evidence })
  })

  it('Given a pair that is not listed, should reject it', () => {
    rejectedOnBothTurns('es', 'El camión sigue en la calle.', { entry: 'El automóvil sigue en la calle.', reply: 'Sí.' })
  })
})

describe('[premise guards] the reading question is context, not evidence', () => {
  it('Given a premise only the question holds, should reject it on both turns', () => {
    rejectedOnBothTurns('es', 'La venta de la casa te preocupa.', {
      entry: 'Mi hermana quiere vender la casa.',
      reply: 'No lo sé.',
      question: '¿Te preocupa la venta de la casa?',
    })
  })
})

describe('[premise guards] translation grounds only through reviewed pairs', () => {
  it('Given an unrelated action and place, should reject it', () => {
    rejectedOnBothTurns('es', 'Has comido en el restaurante.', { entry: 'No encuentro la entrada.', reply: 'I looked in the backpack.' })
  })

  it.each([
    ['Has mirado en la mochila.', 'I looked in the backpack.', 'No encuentro la entrada.'],
    ['Has dormido mal.', 'I slept badly.', 'Hoy estoy en casa.'],
  ] as const)('Given %j for %j, should accept the listed pairs on both turns', (text, reply, entry) => {
    acceptedOnBothTurns('es', text, { entry, reply })
  })

  it('Given a listed pair beside an unlisted word, should reject it', () => {
    rejectedOnBothTurns('es', 'Has mirado en la mochila azul.', { entry: 'No encuentro la entrada.', reply: 'I looked in the backpack.' })
  })
})

describe('[premise guards] a count of options, not a count of things', () => {
  const house = { entry: 'La casa está en venta.', reply: 'Sí.' }

  it.each([
    ['Las dos casas están en venta.', house],
    ['Ambos hermanos quieren vender la casa.', { entry: 'Mi hermano quiere vender la casa.', reply: 'Sí.' }],
  ] as const)('Given %j, should reject the invented quantity', (text, situation) => {
    expect(turnTwoAnswer('es', text, situation)).toBeNull()
  })

  it('Given the answer’s own two options, should keep the count', () => {
    const text = 'En tus palabras hay dos posibilidades: la casa en venta, o nada. Cualquiera de las dos puede servir.'
    expect(turnTwoAnswer('es', text, { entry: 'La casa está en venta. Quizá nada.', reply: 'Sí.' })).toEqual({ kind: 'answer', text })
  })
})

describe('[premise guards] polarity', () => {
  const refusal = { entry: 'No quiero vender la casa.', reply: 'Sí.' }

  it.each([
    ['es', 'Quieres vender la casa.', 'No quiero vender la casa.', 'No quieres vender la casa.'],
    ['pt-br', 'Você quer vender a casa.', 'Não quero vender a casa.', 'Você não quer vender a casa.'],
    ['en', 'You want to sell the house.', "I don't want to sell the house.", "You don't want to sell the house."],
  ] as const)('Given a negated %s predicate, should refuse the asserted version and keep the negated one', (locale, flipped, evidence, faithful) => {
    rejectedOnBothTurns(locale, flipped, { entry: evidence, reply: 'Sí.' })
    acceptedOnBothTurns(locale, faithful, { entry: evidence, reply: 'Sí.' })
  })

  it('Given an asserted predicate, should refuse the negated version', () => {
    rejectedOnBothTurns('es', 'No quieres vender la casa.', { entry: 'Quiero vender la casa.', reply: 'Sí.' })
    expect(refusal.entry).toContain('No quiero')
  })

  it('Given a negated knowing, should not negate what is known', () => {
    acceptedOnBothTurns('es', 'Quizá puedas vaciar el despacho y meter la cama.', {
      entry: 'No sé dónde meter la cama. El despacho está lleno de cajas.',
      reply: 'Quizá pueda vaciar el despacho.',
    })
  })
})

describe('[premise guards] a need is scoped to what the person needed', () => {
  const situation = { entry: 'Mi hermana quiere vender la casa.', reply: 'Necesito descansar.' }

  it('Given another need in the answer, should reject it', () => {
    expect(turnTwoAnswer('es', 'Necesitas vender la casa.', situation)).toBeNull()
    expect(turnTwoAnswer('es', 'Necesitas descansar.', situation)).not.toBeNull()
  })

  it.each([
    ['es', 'Necesitas dos días más antes de decidir sobre la casa.', 'Necesito dos días más antes de decidir sobre la casa.'],
    ['pt-br', 'Você precisa de dois dias antes de decidir sobre a casa.', 'Preciso de dois dias antes de decidir sobre a casa.'],
  ] as const)('Given %s and the same need stated, should keep it', (locale, text, reply) => {
    expect(turnTwoAnswer(locale, text, { entry: '', reply })).toEqual({ kind: 'answer', text })
  })
})

describe('[premise guards] purpose, clause by clause', () => {
  it('Given another recipient in the purpose, should reject it', () => {
    const s = { entry: 'Marta vive aquí.', reply: 'Necesito dos días para hablar con Ana.' }
    expect(turnOneRejects('es', 'Necesitas dos días para hablar con Marta.', s)).toBe(true)
    expect(turnOneRejects('es', 'Necesitas dos días para hablar con Ana.', s)).toBe(false)
  })

  it('Given a condition attached to the purpose, should keep it', () => {
    const s = { entry: '', reply: 'Necesito dos días para firmar el contrato, si me aprueban el préstamo.' }
    expect(turnOneRejects('es', 'Necesitas dos días para firmar el contrato.', s)).toBe(true)
    expect(turnOneRejects('es', 'Necesitas dos días para firmar el contrato, si te aprueban el préstamo.', s)).toBe(false)
  })

  it('Given a purpose in another reply clause, should not pool the clauses', () => {
    const s = { entry: '', reply: 'Necesito dos días para descansar. Tengo que firmar.' }
    expect(turnOneRejects('es', 'Necesitas dos días para firmar.', s)).toBe(true)
  })

  it('Given an equivalent purpose verb on the list, should accept it', () => {
    const s = { entry: 'Estoy cansado.', reply: 'Necesito tiempo para reposar.' }
    expect(turnOneRejects('es', 'Necesitas tiempo para descansar.', s)).toBe(false)
  })
})

describe('[premise guards] reader gender across clauses', () => {
  it('Given a coordinated reader clause, should flag it; a postposed subject should pass', () => {
    const s = { entry: 'O relatório ficou pronto.', reply: 'Sim.' }
    expect(invalidTextRules('O relatório ficou pronto e você ficou cansada.', s.reply, 'pt-br', s.entry)).toContain('gendered-wording')
    expect(invalidTextRules('Ficou pronto o relatório.', s.reply, 'pt-br', s.entry)).not.toContain('gendered-wording')
    expect(invalidTextRules('Ficou esgotada com o relatório.', s.reply, 'pt-br', s.entry)).toContain('gendered-wording')
  })
})

describe('[premise guards] Portuguese nos que', () => {
  it('Given em plus os before que, should not read it as the first person', () => {
    const text = 'Você pensou nos que ficaram em casa.'
    expect(turnTwoAnswer('pt-br', text, { entry: 'Pensei nos que ficaram em casa.', reply: 'Sim.' })).toEqual({ kind: 'answer', text })
  })
})
