import { describe, expect, it } from 'vitest'
import type { SupportedLocale } from '@tides/translations'
import type { ReplyAnswerPromptInput } from './build-reply-answer-prompt'
import { parseReplyAnswerJson } from './parse-reply-answer-json'
import { invalidAnswerRules, replyAnswerEvidenceOf } from './reply-answer-evidence'

const inputOf = (locale: SupportedLocale, parts: Partial<ReplyAnswerPromptInput>): ReplyAnswerPromptInput => ({
  locale,
  entry: '',
  reading: { title: '', paragraphs: [], question: null },
  turnOne: { reply: '', answer: null },
  turnTwo: '¿Qué sugieres?',
  labels: [],
  earlier: [],
  observations: [],
  ...parts,
})

const rulesFor = (locale: SupportedLocale, text: string, parts: Partial<ReplyAnswerPromptInput>) =>
  invalidAnswerRules(text, replyAnswerEvidenceOf(inputOf(locale, parts)), locale)

const parsed = (locale: SupportedLocale, text: string, parts: Partial<ReplyAnswerPromptInput>) =>
  parseReplyAnswerJson(
    JSON.stringify({ kind: 'answer', text }),
    locale,
    replyAnswerEvidenceOf(inputOf(locale, parts)),
  )

describe('[reply answer evidence] what the person supplied', () => {
  const house = {
    entry: 'Mi hermana quiere vender la casa ya. Yo no sé si estoy listo.',
    turnOne: { reply: 'Necesito dos días más antes de decidir.', answer: 'Dos días más.' },
  }

  it('Given earlier passages, labels and affirmed observations, should count them as supplied but only person words as stated', () => {
    const evidence = replyAnswerEvidenceOf(
      inputOf('es', {
        ...house,
        turnTwo: 'Dime qué ves.',
        earlier: [{ when: 'hace dos semanas', sentences: ['La casa me pesa.'] }],
        labels: ['Marta'],
        observations: [{ sentence: 'Tus días hablan de familia.', evidence: 'en 4 entradas' }],
      }),
    )
    expect(evidence.statedByPerson).toContain('La casa me pesa.')
    expect(evidence.statedByPerson).not.toContain('Marta')
    expect(evidence.supplied).toContain('hace dos semanas')
    expect(evidence.supplied).toContain('Marta')
    expect(evidence.supplied).toContain('en 4 entradas')
  })

  it('Given a history claim with no earlier passage, should reject it as invented', () => {
    const text = 'La casa ya te pesaba hace dos semanas, y entonces también era la venta.'
    expect(rulesFor('es', text, house)).toContain('ungrounded-content')
    const withHistory = { ...house, earlier: [{ when: 'hace dos semanas', sentences: ['La casa me pesa por la venta.'] }] }
    expect(rulesFor('es', text, withHistory)).toEqual([])
  })

  it('Given an invented person, cause and gender, should reject it', () => {
    expect(parsed('es', 'Estás agotada por la reunión con Marta.', house)).toBeNull()
    expect(rulesFor('es', 'Estás agotada por la reunión con Marta.', house)).toEqual(
      expect.arrayContaining(['ungrounded-content', 'gendered-wording']),
    )
  })

  it('Given a name or number only the reading holds, should reject it', () => {
    const reading = { title: 'La casa', paragraphs: ['Marta llamó tres veces.'], question: '¿Qué le dirías a Marta?' }
    expect(rulesFor('es', 'Marta llamó tres veces por la casa.', { ...house, reading })).toContain('ungrounded-content')
    expect(rulesFor('es', 'Una posibilidad es decir lo de la casa a tu hermana.', { ...house, reading })).toEqual([])
  })

  it('Given a word that only the reading paragraphs hold, should not ground it', () => {
    const reading = { title: 'La casa', paragraphs: ['La puerta sigue abierta en esta casa vieja.'], question: null }
    expect(rulesFor('es', 'La puerta abierta de la casa vieja sigue ahí.', { ...house, reading })).toContain('ungrounded-content')
  })

  it('Given a changed object that the person never wrote, should reject it and keep the faithful one', () => {
    expect(rulesFor('es', 'La casa está en tu habitación.', { entry: 'La casa está en la mesa.' })).toContain('ungrounded-content')
    expect(rulesFor('es', 'La casa está en la mesa.', { entry: 'La casa está en la mesa.' })).toEqual([])
  })

  it('Given four relational words in sixty words, should reject; three should pass', () => {
    const entry = 'La casa.'
    expect(rulesFor('es', 'Esto conecta y combina con la casa, y cuadra con ella.', { entry })).toEqual([])
    expect(rulesFor('es', 'Esto conecta y combina con la casa, cuadra con ella y enlaza con todo.', { entry })).toContain('ungrounded-content')
  })

  it('Given a count of options, should not read it as a quantity of something', () => {
    const text = 'En tus palabras hay dos posibilidades: decidir antes, o dos días más. Cualquiera de las dos puede servir.'
    expect(rulesFor('es', text, house)).toEqual([])
    expect(rulesFor('es', 'Son tres días más.', house)).toContain('ungrounded-content')
  })
})

describe('[reply answer evidence] a need the person stated', () => {
  it.each([
    [
      'es',
      'Necesitas dos días más antes de decidir sobre la casa.',
      { entry: 'Mi hermana quiere vender la casa.', turnOne: { reply: 'Necesito dos días más antes de decidir.', answer: null } },
    ],
    [
      'pt-br',
      'Você precisa de dois dias antes de decidir sobre a casa.',
      { entry: 'Meu irmão quer vender a casa.', turnOne: { reply: 'Preciso de dois dias antes de decidir.', answer: null } },
    ],
    [
      'en',
      'You need two more days before deciding about the house.',
      { entry: 'My sister wants to sell the house.', turnOne: { reply: 'I need two more days before deciding.', answer: null } },
    ],
  ] as const)('Given %s and a need in their own words, should keep the returned need', (locale, text, parts) => {
    expect(parsed(locale, text, parts)).toEqual({ kind: 'answer', text })
  })

  it.each([
    ['es', 'Necesitas hablar con tu hermana sobre la casa.', { entry: 'Mi hermana quiere vender la casa.' }],
    ['pt-br', 'Você precisa falar com seu irmão sobre a casa.', { entry: 'Meu irmão quer vender a casa.' }],
    ['en', 'You need to talk to your sister about the house.', { entry: 'My sister wants to sell the house.' }],
  ] as const)('Given %s and no stated need, should still reject the prescription', (locale, text, parts) => {
    expect(parsed(locale, text, parts)).toBeNull()
  })

  it('Given a stated need but a different purpose, should reject the purpose swap', () => {
    const parts = {
      entry: 'Voy a devolver la caja.',
      turnOne: { reply: 'Necesito unos días para descansar.', answer: null },
    }
    expect(parsed('es', 'Necesitas unos días para devolver la caja.', parts)).toBeNull()
    expect(parsed('es', 'Necesitas unos días para descansar.', parts)).not.toBeNull()
  })
})

describe('[reply answer evidence] gender', () => {
  it('Given a gendered participle the person used for themselves, should still refuse to assign it to them', () => {
    const parts = { entry: 'Volví cansada del trabajo.' }
    expect(parsed('es', 'Has vuelto cansada del trabajo.', parts)).toBeNull()
    expect(parsed('es', 'Volviste del trabajo.', parts)).not.toBeNull()
  })

  it('Given a report that ended, should not read the report as the reader', () => {
    const parts = { entry: 'O relatório ficou terminado. Você disse isso hoje.' }
    expect(parsed('pt-br', 'O relatório ficou terminado.', parts)).not.toBeNull()
  })
})

describe('[reply answer evidence] Portuguese nos', () => {
  const parts = {
    entry: 'Falei da casa nesses dois dias. A venda continua em aberto.',
    turnOne: { reply: 'Falei da casa nos dois dias.', answer: null },
  }

  it('Given nos as em plus os, should not read it as first person', () => {
    const text = 'Você falou da casa nos dois dias, e hoje a venda continua em aberto.'
    expect(parsed('pt-br', text, parts)).toEqual({ kind: 'answer', text })
  })

  it.each([
    'Isso nos ajuda a ver a casa nesses dois dias.',
    'Nós vemos a casa nesses dois dias.',
    'Nosso olhar vê a casa nesses dois dias.',
    'Falar da casa pode ajudar-nos a ver a venda.',
  ])('Given the first person %j, should reject it', (text) => {
    expect(parsed('pt-br', text, parts)).toBeNull()
  })
})
