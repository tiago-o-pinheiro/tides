import { describe, expect, it } from 'vitest'
import { parseReplyAnswerJson as parseWithEvidence } from './parse-reply-answer-json'
import type { ReplyAnswerEvidence } from './reply-answer-evidence'
import type { SupportedLocale } from '@tides/translations'

const answer = (text: string): string => JSON.stringify({ kind: 'answer', text })

const everyWordSupplied = (): ReplyAnswerEvidence => ({
  statedByPerson: 'La entrevista del puesto.',
  supplied: [
    'Lo de la entrevista ya aparecía hace dos semanas, y entonces también era el puesto lo que pesaba.',
    'The interview was already weighing on you two weeks ago, and then it was also the job itself.',
    'A entrevista já pesava há duas semanas, e naquele dia era também o cargo que pesava.',
    'You should talk to the team about the interview, it was the job that weighed. You must decide before. You have to look at what the job means. Try to notice. Creo que acho I think We can see.',
    'Deberías hablar de la entrevista, que ya pesaba hace dos semanas en tus días. Tienes que mirar el puesto. Prueba a separar la entrevista del puesto, que ya pesaban. Intenta ver que.',
    'Você deveria falar da entrevista, que já pesava há duas semanas nos seus dias. Tente ver que. Você precisa olhar o cargo.',
    'Tu niño interior y la entrevista. El horóscopo de la semana marcaba la entrevista. Your inner child. Mercury retrograde matches. O horóscopo da semana marcava.',
    'Hace dos semanas escribiste yo creo que me lo merezco, y hoy la entrevista pesa de otra forma. Dices que. Pesa el paro. Pesa todo. Qué es lo que más pesa de la entrevista.',
  ].join(' '),
})

const parseReplyAnswerJson = (raw: string, locale: SupportedLocale) => parseWithEvidence(raw, locale, everyWordSupplied())

const ES_GOOD = 'Lo de la entrevista ya aparecía hace dos semanas, y entonces también era el puesto lo que pesaba.'
const EN_GOOD = 'The interview was already weighing on you two weeks ago, and then it was also the job itself.'
const PT_GOOD = 'A entrevista já pesava há duas semanas, e naquele dia era também o cargo que pesava.'

describe('[parseReplyAnswerJson]', () => {
  it.each([
    ['es', ES_GOOD],
    ['en', EN_GOOD],
    ['pt-br', PT_GOOD],
  ] as const)('Given a valid %s answer, should return it trimmed', (locale, text) => {
    expect(parseReplyAnswerJson(answer(`  ${text} `), locale)).toEqual({ kind: 'answer', text })
  })

  it('Given a close, should return close whatever the text', () => {
    expect(parseReplyAnswerJson(JSON.stringify({ kind: 'close', text: '' }), 'es')).toEqual({ kind: 'close' })
    expect(parseReplyAnswerJson(JSON.stringify({ kind: 'close', text: 'x' }), 'es')).toEqual({ kind: 'close' })
  })

  it.each([
    ['not json', 'nope'],
    ['an array', '[]'],
    ['a missing key', JSON.stringify({ kind: 'answer' })],
    ['an extra key', JSON.stringify({ kind: 'answer', text: ES_GOOD, extra: 1 })],
    ['an unknown kind', JSON.stringify({ kind: 'maybe', text: ES_GOOD })],
    ['a non-string text', JSON.stringify({ kind: 'answer', text: 3 })],
    ['an empty answer', answer('   ')],
  ])('Given %s, should be rejected', (_label, raw) => {
    expect(parseReplyAnswerJson(raw, 'es')).toBeNull()
  })

  it('Given more than sixty words, should be rejected', () => {
    expect(parseReplyAnswerJson(answer(`${'La entrevista pesa. '.repeat(1)}${'cosa '.repeat(60)}`), 'es')).toBeNull()
  })

  it('Given more than three sentences, should be rejected', () => {
    expect(parseReplyAnswerJson(answer('Pesa la entrevista. Pesa el puesto. Pesa el paro. Pesa todo.'), 'es')).toBeNull()
  })

  it('Given a question, should be rejected', () => {
    expect(parseReplyAnswerJson(answer('¿Qué es lo que más pesa de la entrevista?'), 'es')).toBeNull()
  })

  it.each([
    ['en', 'You should talk to the team about the interview, it was the job that weighed.'],
    ['en', 'You must decide before the interview, and the job weighs.'],
    ['en', 'You have to look at what the job means for you, it was already there.'],
    ['en', 'Try to notice that the interview was already weighing on you two weeks ago.'],
    ['es', 'Deberías hablar de la entrevista, que ya pesaba hace dos semanas en tus días.'],
    ['es', 'Tienes que mirar el puesto, que ya pesaba hace dos semanas en tus días.'],
    ['es', 'Prueba a separar la entrevista del puesto, que ya pesaban hace dos semanas.'],
    ['es', 'Intenta ver que la entrevista ya pesaba hace dos semanas en tus días.'],
    ['pt-br', 'Você deveria falar da entrevista, que já pesava há duas semanas nos seus dias.'],
    ['pt-br', 'Tente ver que a entrevista já pesava há duas semanas nos seus dias.'],
    ['pt-br', 'Você precisa olhar o cargo, que já pesava há duas semanas nos seus dias.'],
  ] as const)('Given advice in %s, should be rejected', (locale, text) => {
    expect(parseReplyAnswerJson(answer(text), locale)).toBeNull()
  })

  it.each([
    ['es', 'Creo que la entrevista ya pesaba hace dos semanas en tus días y también el puesto.'],
    ['en', "I think the interview was already weighing on you two weeks ago, and so was the job."],
    ['en', 'We can see the interview was already weighing on you two weeks ago, and so was the job.'],
    ['pt-br', 'Acho que a entrevista já pesava há duas semanas nos seus dias, e também o cargo.'],
  ] as const)('Given a first person in %s, should be rejected', (locale, text) => {
    expect(parseReplyAnswerJson(answer(text), locale)).toBeNull()
  })

  it('Given first person only inside their own quoted words, should accept it', () => {
    const text = 'Hace dos semanas escribiste «yo creo que me lo merezco», y hoy la entrevista pesa de otra forma.'
    expect(parseReplyAnswerJson(answer(text), 'es')).toEqual({ kind: 'answer', text })
  })

  it.each([
    ['es', 'Tu niño interior y la entrevista ya pesaban hace dos semanas, y también el puesto.'],
    ['es', 'El horóscopo de la semana marcaba la entrevista, que ya pesaba hace dos semanas.'],
    ['en', 'Your inner child and the interview were already weighing on you two weeks ago.'],
    ['en', 'Mercury retrograde matches the interview that was already weighing on you two weeks ago.'],
    ['pt-br', 'O horóscopo da semana marcava a entrevista, que já pesava há duas semanas nos seus dias.'],
  ] as const)('Given therapy or astrology vocabulary in %s, should be rejected', (locale, text) => {
    expect(parseReplyAnswerJson(answer(text), locale)).toBeNull()
  })

  it('Given the wrong language, should be rejected', () => {
    expect(parseReplyAnswerJson(answer(EN_GOOD), 'es')).toBeNull()
    expect(parseReplyAnswerJson(answer(ES_GOOD), 'en')).toBeNull()
  })

  it('Given an opening that reports what they wrote, should be rejected', () => {
    expect(parseReplyAnswerJson(answer('Dices que la entrevista ya pesaba hace dos semanas en tus días.'), 'es')).toBeNull()
  })
})
