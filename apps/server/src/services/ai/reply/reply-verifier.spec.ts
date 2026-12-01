import { beforeEach, describe, expect, it, vi } from 'vitest'

const callAiRawSpy = vi.fn()

vi.mock('../ai-client', () => ({ callAiRaw: callAiRawSpy }))

const { buildVerifierMessages, parseVerifierVerdict, verifierRetryHint, verifyReplyAnswer } = await import('./reply-verifier')

const TURN_ONE = {
  locale: 'es' as const,
  surface: 'turn1' as const,
  personWords: { entry: 'La "carta" está en la mesa.', replies: ['Ahí está.'], earlier: [] },
  suppliedContext: { labels: [], observations: [] },
  answer: 'La carta está en la mesa.',
}

const TURN_TWO = {
  locale: 'es' as const,
  surface: 'turn2' as const,
  personWords: {
    entry: 'Mi hermana quiere vender la casa.',
    replies: ['Necesito dos días.', '¿Qué ves?'],
    earlier: [{ when: 'hace dos semanas', sentences: ['La casa me pesa.'] }],
  },
  suppliedContext: {
    labels: ['la casa'],
    observations: [{ observation: 'Tus días hablan de familia.', evidence: 'en 4 entradas' }],
  },
  answer: 'Necesitas dos días.',
}

describe('[reply verifier] messages', () => {
  it('Given turn 1, should send one JSON object with the entry and the reply only', () => {
    const { user, system } = buildVerifierMessages(TURN_ONE)
    expect(JSON.parse(user)).toEqual({
      Locale: 'es',
      Surface: 'turn1',
      "Person's words": { "Today's entry": 'La "carta" está en la mesa.', 'Reply 1': 'Ahí está.' },
      Answer: 'La carta está en la mesa.',
    })
    expect(system).toContain('semantic verifier')
    expect(system.match(/^Example \d+$/gmu)).toHaveLength(14)
  })

  it('Given turn 1 with a reading question, should send it as its own field after the person words and before the answer', () => {
    const parsed = JSON.parse(buildVerifierMessages({ ...TURN_ONE, readingQuestion: '¿Qué hay en la mesa?' }).user) as Record<string, unknown>
    expect(Object.keys(parsed)).toEqual(['Locale', 'Surface', "Person's words", 'Question answered by Reply 1', 'Answer'])
    expect(parsed['Question answered by Reply 1']).toBe('¿Qué hay en la mesa?')
    expect(JSON.stringify(parsed["Person's words"])).not.toContain('¿Qué hay en la mesa?')
  })

  it('Given turn 2 with a reading question, should send it as its own field and not among the person words', () => {
    const parsed = JSON.parse(buildVerifierMessages({ ...TURN_TWO, readingQuestion: '¿Qué pesa más?' }).user) as Record<string, unknown>
    expect(Object.keys(parsed)).toEqual(['Locale', 'Surface', "Person's words", 'Supplied context', 'Question answered by Reply 1', 'Answer'])
    expect(parsed['Question answered by Reply 1']).toBe('¿Qué pesa más?')
    expect(JSON.stringify(parsed["Person's words"])).not.toContain('¿Qué pesa más?')
  })

  it.each([null, undefined, '', '   '])('Given the reading question %j, should send no question field', (readingQuestion) => {
    expect(Object.keys(JSON.parse(buildVerifierMessages({ ...TURN_ONE, readingQuestion }).user) as object)).toEqual(['Locale', 'Surface', "Person's words", 'Answer'])
    expect(Object.keys(JSON.parse(buildVerifierMessages({ ...TURN_TWO, readingQuestion }).user) as object)).not.toContain('Question answered by Reply 1')
  })

  it('Given the instructions, should say the question frames the reply, is never evidence, and leaves a claim only it supports unsupported', () => {
    const { system } = buildVerifierMessages(TURN_ONE)
    expect(system).toContain('When “Question answered by Reply 1” is supplied')
    expect(system).toContain('It frames the reply and is never evidence: a claim supported only by the question stays unsupported.')
    expect(system).toContain('every other premise of the question or the reading remains unsupported')
  })

  it('Given turn 2, should pass both replies, earlier entries and the supplied context', () => {
    const parsed = JSON.parse(buildVerifierMessages(TURN_TWO).user) as Record<string, unknown>
    expect(parsed).toEqual({
      Locale: 'es',
      Surface: 'turn2',
      "Person's words": {
        "Today's entry": 'Mi hermana quiere vender la casa.',
        'Reply 1': 'Necesito dos días.',
        'Reply 2': '¿Qué ves?',
        'Earlier entries': [{ When: 'hace dos semanas', Sentences: ['La casa me pesa.'] }],
      },
      'Supplied context': {
        Labels: ['la casa'],
        'Affirmed awareness observations': [{ Observation: 'Tus días hablan de familia.', Evidence: 'en 4 entradas' }],
      },
      Answer: 'Necesitas dos días.',
    })
  })

  it('Given any input, should never carry a reading or its question', () => {
    for (const input of [TURN_ONE, TURN_TWO]) {
      const keys = JSON.stringify(Object.keys(JSON.parse(buildVerifierMessages(input).user) as object))
      expect(keys).not.toMatch(/reading|question/iu)
    }
  })
})

describe('[reply verifier] verdict parsing', () => {
  const answer = 'Quemaste la carta. Y la mesa.'

  it.each([
    ['supported', '{"supported":true,"unsupported":[]}', { kind: 'supported' }],
    ['unsupported with spans', '{"supported":false,"unsupported":["Quemaste la carta."]}', { kind: 'unsupported', spans: ['Quemaste la carta.'] }],
    ['a span that is not a substring', '{"supported":false,"unsupported":["Quemaste la carta.","Algo inventado"]}', { kind: 'unsupported', spans: ['Quemaste la carta.'] }],
    ['an empty list with supported false', '{"supported":false,"unsupported":[]}', { kind: 'unsupported', spans: [] }],
    ['only dropped spans', '{"supported":false,"unsupported":["nope"]}', { kind: 'unsupported', spans: [] }],
    ['not json', 'nope', { kind: 'unavailable' }],
    ['an array', '[]', { kind: 'unavailable' }],
    ['an extra key', '{"supported":true,"unsupported":[],"why":"x"}', { kind: 'unavailable' }],
    ['a missing key', '{"supported":true}', { kind: 'unavailable' }],
    ['supported with spans', '{"supported":true,"unsupported":["Quemaste la carta."]}', { kind: 'unavailable' }],
    ['non-string spans', '{"supported":false,"unsupported":[1]}', { kind: 'unavailable' }],
  ])('Given %s, should return the verdict', (_label, raw, expected) => {
    expect(parseVerifierVerdict(raw, answer)).toEqual(expected)
  })

  it('Given spans, should write the retry hint with the array on one line', () => {
    const hint = verifierRetryHint(['A "x"', 'B'])
    expect(hint).toContain('rejected for unsupported content: ["A \\"x\\"","B"].')
    expect(hint.split('\n')).toHaveLength(1)
  })
})

describe('[reply verifier] the call', () => {
  beforeEach(() => {
    callAiRawSpy.mockReset()
  })

  it('Given a supported verdict, should call the verify surface at temperature 0', async () => {
    callAiRawSpy.mockResolvedValue('{"supported":true,"unsupported":[]}')

    expect(await verifyReplyAnswer(TURN_ONE, new AbortController().signal)).toEqual({ kind: 'supported' })
    expect(callAiRawSpy.mock.calls[0]?.[3]).toMatchObject({ surface: 'entry-reply-verify', temperature: 0 })
  })

  it.each([
    ['a null reply', () => callAiRawSpy.mockResolvedValue(null)],
    ['a thrown error', () => callAiRawSpy.mockImplementation(async () => { throw new Error('timeout') })],
    ['malformed json', () => callAiRawSpy.mockResolvedValue('{"supported":')],
  ])('Given %s, should be unavailable', async (_label, arrange) => {
    arrange()
    expect(await verifyReplyAnswer(TURN_ONE, new AbortController().signal)).toEqual({ kind: 'unavailable' })
  })

  it('Given a log, should record the verdict and counts but no journal text', async () => {
    callAiRawSpy.mockResolvedValue('{"supported":false,"unsupported":["La carta está en la mesa."]}')
    const info = vi.fn()

    await verifyReplyAnswer(TURN_ONE, new AbortController().signal, { info } as never)

    const [fields] = info.mock.calls.find(([entry]) => (entry as { event: string }).event === 'ai.reply_verify') ?? []
    expect(fields).toMatchObject({ event: 'ai.reply_verify', verdict: 'unsupported', spanCount: 1, surface: 'turn1' })
    expect(JSON.stringify(fields)).not.toContain('carta')
    expect(fields).not.toHaveProperty('reason')
  })

  it.each([
    ['a null reply', 'failed', () => callAiRawSpy.mockResolvedValue(null), () => new AbortController()],
    ['a thrown error', 'error', () => callAiRawSpy.mockImplementation(async () => { throw new Error('boom') }), () => new AbortController()],
    ['an aborted signal', 'timeout', () => callAiRawSpy.mockImplementation(async () => { throw new Error('aborted') }), () => {
      const controller = new AbortController()
      controller.abort()
      return controller
    }],
    ['malformed json', 'parse', () => callAiRawSpy.mockResolvedValue('{"supported":'), () => new AbortController()],
  ])('Given %s, should log the unavailable reason %s', async (_label, reason, arrange, controllerOf) => {
    arrange()
    const info = vi.fn()

    await verifyReplyAnswer(TURN_ONE, controllerOf().signal, { info } as never)

    const [fields] = info.mock.calls.find(([entry]) => (entry as { event: string }).event === 'ai.reply_verify') ?? []
    expect(fields).toMatchObject({ verdict: 'unavailable', reason })
  })
})
