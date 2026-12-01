import { beforeEach, describe, expect, it, vi } from 'vitest'
import { RateLimitedError } from '../errors'

const callAiRawSpy = vi.fn()
const isAiConfiguredSpy = vi.fn()
const verifySpy = vi.fn()

vi.mock('../ai-client', () => ({
  callAiRaw: (...args: unknown[]) =>
    (args[3] as { surface: string }).surface === 'entry-reply-verify' ? verifySpy(...args) : callAiRawSpy(...args),
  isAiConfigured: isAiConfiguredSpy,
}))
vi.mock('../config', () => ({ aiSettings: () => ({}) }))

const { getReplyAnswer } = await import('./get-reply-answer')

const INPUT = {
  locale: 'es' as const,
  entry: 'Me cambiaron la entrevista de día y no sé por qué estoy nervioso.',
  reading: { title: 'La entrevista aplazada', paragraphs: ['Algo.'], question: null },
  turnOne: { reply: 'Quizá es el puesto.', answer: 'El puesto.' },
  turnTwo: 'Qué sugieres con lo que ya me conoces',
  labels: [],
  earlier: [{ when: 'hace dos semanas', sentences: ['La entrevista ya me pesaba en mis días.'] }],
  observations: [],
}

const good = JSON.stringify({
  kind: 'answer',
  text: 'La entrevista ya pesaba hace dos semanas en tus días, y entonces también era el puesto.',
})
const close = JSON.stringify({ kind: 'close', text: '' })
const advice = JSON.stringify({ kind: 'answer', text: 'Deberías hablar de la entrevista con alguien de confianza.' })

describe('[getReplyAnswer]', () => {
  beforeEach(() => {
    callAiRawSpy.mockReset()
    verifySpy.mockReset().mockResolvedValue(null)
    isAiConfiguredSpy.mockReset().mockReturnValue(true)
  })

  it('Given a valid answer, should call once on the entry-reply-answer surface and return the text', async () => {
    callAiRawSpy.mockResolvedValue(good)

    expect(await getReplyAnswer(INPUT)).toContain('La entrevista ya pesaba')
    expect(callAiRawSpy).toHaveBeenCalledTimes(1)
    expect(callAiRawSpy.mock.calls[0]?.[3]).toMatchObject({ surface: 'entry-reply-answer' })
  })

  it('Given a supported verdict, should pass the person words and the supplied context to the verifier', async () => {
    callAiRawSpy.mockResolvedValue(good)
    verifySpy.mockResolvedValue('{"supported":true,"unsupported":[]}')

    expect(await getReplyAnswer({
      ...INPUT,
      labels: ['la entrevista'],
      observations: [{ sentence: 'Tus días hablan de trabajo.', evidence: 'en 4 entradas' }],
    })).toContain('La entrevista ya pesaba')
    expect(verifySpy).toHaveBeenCalledTimes(1)
    const user = JSON.parse(verifySpy.mock.calls[0]?.[1] as string) as Record<string, Record<string, unknown>>
    expect(user["Person's words"]).toMatchObject({
      'Reply 1': 'Quizá es el puesto.',
      'Reply 2': 'Qué sugieres con lo que ya me conoces',
      'Earlier entries': [{ When: 'hace dos semanas', Sentences: ['La entrevista ya me pesaba en mis días.'] }],
    })
    expect(user['Supplied context']).toEqual({
      Labels: ['la entrevista'],
      'Affirmed awareness observations': [{ Observation: 'Tus días hablan de trabajo.', Evidence: 'en 4 entradas' }],
    })
    expect(JSON.stringify(user)).not.toContain('Algo.')
    expect(Object.keys(user)).not.toContain('Question answered by Reply 1')
  })

  it('Given a reading with a question, should pass it to the verifier as its own field and not as the person words', async () => {
    callAiRawSpy.mockResolvedValue(good)
    verifySpy.mockResolvedValue('{"supported":true,"unsupported":[]}')

    await getReplyAnswer({ ...INPUT, reading: { ...INPUT.reading, question: '¿Qué pesa más del puesto?' } })

    const user = JSON.parse(verifySpy.mock.calls[0]?.[1] as string) as Record<string, unknown>
    expect(user['Question answered by Reply 1']).toBe('¿Qué pesa más del puesto?')
    expect(JSON.stringify(user["Person's words"])).not.toContain('pesa más del puesto')
  })

  it('Given an unsupported verdict, should retry with the spans and stop at two verifier calls', async () => {
    callAiRawSpy.mockResolvedValue(good)
    verifySpy.mockResolvedValue('{"supported":false,"unsupported":["y entonces también era el puesto"]}')

    expect(await getReplyAnswer(INPUT)).toBeNull()
    expect(callAiRawSpy).toHaveBeenCalledTimes(2)
    expect(verifySpy).toHaveBeenCalledTimes(2)
    expect(callAiRawSpy.mock.calls[1]?.[1]).toContain('rejected for unsupported content: ["y entonces también era el puesto"]')
  })

  it('Given an unsupported verdict and then a supported one, should serve the second answer', async () => {
    callAiRawSpy.mockResolvedValue(good)
    verifySpy
      .mockResolvedValueOnce('{"supported":false,"unsupported":["y entonces también era el puesto"]}')
      .mockResolvedValueOnce('{"supported":true,"unsupported":[]}')

    expect(await getReplyAnswer(INPUT)).toContain('La entrevista ya pesaba')
  })

  it('Given an unavailable verifier and an invented answer, should fall back to the lexical guard and return null', async () => {
    callAiRawSpy.mockResolvedValue(good)
    verifySpy.mockResolvedValue('not json')

    expect(await getReplyAnswer({ ...INPUT, earlier: [] })).toBeNull()
  })

  it('Given a close, should return null without a second attempt', async () => {
    callAiRawSpy.mockResolvedValue(close)

    expect(await getReplyAnswer(INPUT)).toBeNull()
    expect(callAiRawSpy).toHaveBeenCalledTimes(1)
  })

  it('Given a guard-invalid answer then a valid one, should take the second attempt', async () => {
    callAiRawSpy.mockResolvedValueOnce(advice).mockResolvedValueOnce(good)

    expect(await getReplyAnswer(INPUT)).toContain('La entrevista ya pesaba')
    expect(callAiRawSpy).toHaveBeenCalledTimes(2)
  })

  it('Given a hard-rule failure, should name the rejected rule in the second prompt', async () => {
    const gendered = JSON.stringify({ kind: 'answer', text: 'Te sientes ansiosa por la entrevista.' })
    callAiRawSpy.mockResolvedValueOnce(gendered).mockResolvedValueOnce(good)

    await getReplyAnswer(INPUT)

    expect(callAiRawSpy.mock.calls[1]?.[1]).toContain('assigned the reader a gender')
    expect(callAiRawSpy.mock.calls[0]?.[1]).not.toContain('rejected')
  })

  it('Given two invalid answers, should return null', async () => {
    callAiRawSpy.mockResolvedValue(advice)

    expect(await getReplyAnswer(INPUT)).toBeNull()
    expect(callAiRawSpy).toHaveBeenCalledTimes(2)
  })

  it('Given a 429, should return null without a second attempt', async () => {
    callAiRawSpy.mockRejectedValue(new RateLimitedError())

    expect(await getReplyAnswer(INPUT)).toBeNull()
    expect(callAiRawSpy).toHaveBeenCalledTimes(1)
  })

  it('Given no AI configured, should return null without calling', async () => {
    isAiConfiguredSpy.mockReturnValue(false)

    expect(await getReplyAnswer(INPUT)).toBeNull()
    expect(callAiRawSpy).not.toHaveBeenCalled()
  })

  it('Given a thrown timeout, should retry once and then return null', async () => {
    callAiRawSpy.mockRejectedValue(Object.assign(new Error('t'), { name: 'TimeoutError' }))

    expect(await getReplyAnswer(INPUT)).toBeNull()
    expect(callAiRawSpy).toHaveBeenCalledTimes(2)
  })
})
