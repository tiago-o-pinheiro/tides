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

const { getReply } = await import('./get-reply')

const INPUT = {
  locale: 'es' as const,
  entryLanguage: 'es' as const,
  entry: 'Hoy he hablado con mi hermana Marta sobre la casa.',
  reading: { paragraphs: ['Algo.'], question: null },
  replyNow: 'Fue por la casa de Girona.',
}

const good = JSON.stringify({ text: 'La casa de Girona, con Marta.' })
const invalidDecision = JSON.stringify({ text: 'Dices que fue por la casa de Girona.' })
const withQuestion = JSON.stringify({ text: 'La casa de Girona. ¿Con quién hablaste?' })
const wrongLanguage = JSON.stringify({ text: 'The house in the end was with the team and they were all there.' })

const clock = (step: number) => {
  let t = 0
  return () => {
    const value = t
    t += step
    return value
  }
}

describe('[getReply]', () => {
  beforeEach(() => {
    callAiRawSpy.mockReset()
    verifySpy.mockReset().mockResolvedValue(null)
    isAiConfiguredSpy.mockReset().mockReturnValue(true)
  })

  it('Given a valid first answer, should call once on the entry-reply surface', async () => {
    callAiRawSpy.mockResolvedValue(good)

    const text = await getReply(INPUT)

    expect(text).toBe('La casa de Girona, con Marta.')
    expect(callAiRawSpy).toHaveBeenCalledTimes(1)
    expect(callAiRawSpy.mock.calls[0]?.[3]).toMatchObject({ surface: 'entry-reply' })
  })

  it('Given an answer whose extra words come only from the reading paragraphs, should not ground them', async () => {
    callAiRawSpy.mockResolvedValue(JSON.stringify({ text: 'La puerta abierta de la casa de Girona.' }))

    expect(
      await getReply({ ...INPUT, reading: { paragraphs: ['La puerta sigue abierta.'], question: null } }),
    ).toBeNull()
    expect(callAiRawSpy).toHaveBeenCalledTimes(2)
  })

  it('Given an answer whose extra words come from the reading question, should not ground them', async () => {
    callAiRawSpy.mockResolvedValue(JSON.stringify({ text: 'La puerta abierta de la casa de Girona.' }))

    expect(
      await getReply({ ...INPUT, reading: { paragraphs: ['Algo.'], question: '¿Qué puerta sigue abierta?' } }),
    ).toBeNull()
  })

  it('Given a premise that only the reading question holds, should not let it become the person\'s', async () => {
    callAiRawSpy.mockResolvedValue(JSON.stringify({ text: 'La venta de la casa te preocupa.' }))

    expect(
      await getReply({
        locale: 'es',
        entryLanguage: 'es',
        entry: 'Mi hermana quiere vender la casa.',
        reading: { paragraphs: ['Algo.'], question: '¿Te preocupa la venta de la casa?' },
        replyNow: 'No lo sé.',
      }),
    ).toBeNull()
  })

  it('Given a supported verdict, should serve the answer after one verifier call that carries the question and no reading paragraphs', async () => {
    callAiRawSpy.mockResolvedValue(good)
    verifySpy.mockResolvedValue('{"supported":true,"unsupported":[]}')

    const text = await getReply({ ...INPUT, reading: { paragraphs: ['Algo.'], question: '¿Qué puerta?' } })

    expect(text).toBe('La casa de Girona, con Marta.')
    expect(verifySpy).toHaveBeenCalledTimes(1)
    const verifierUser = JSON.parse(verifySpy.mock.calls[0]?.[1] as string) as Record<string, unknown>
    expect(verifierUser['Surface']).toBe('turn1')
    expect(verifierUser['Question answered by Reply 1']).toBe('¿Qué puerta?')
    expect(JSON.stringify(verifierUser)).not.toContain('Algo.')
  })

  it('Given a reading with no question, should send the verifier no question field', async () => {
    callAiRawSpy.mockResolvedValue(good)
    verifySpy.mockResolvedValue('{"supported":true,"unsupported":[]}')

    await getReply(INPUT)

    const verifierUser = JSON.parse(verifySpy.mock.calls[0]?.[1] as string) as Record<string, unknown>
    expect(Object.keys(verifierUser)).toEqual(['Locale', 'Surface', "Person's words", 'Answer'])
  })

  it('Given an unsupported verdict, should retry with the spans in the hint and serve a verified second answer', async () => {
    callAiRawSpy
      .mockResolvedValueOnce(JSON.stringify({ text: 'La casa de Girona.' }))
      .mockResolvedValueOnce(good)
    verifySpy
      .mockResolvedValueOnce('{"supported":false,"unsupported":["La casa de Girona."]}')
      .mockResolvedValueOnce('{"supported":true,"unsupported":[]}')

    expect(await getReply(INPUT)).toBe('La casa de Girona, con Marta.')
    expect(callAiRawSpy).toHaveBeenCalledTimes(2)
    expect(verifySpy).toHaveBeenCalledTimes(2)
    expect(callAiRawSpy.mock.calls[1]?.[1]).toContain('rejected for unsupported content: ["La casa de Girona."]')
  })

  it('Given two unsupported verdicts, should return null and never call the verifier a third time', async () => {
    callAiRawSpy.mockResolvedValue(good)
    verifySpy.mockResolvedValue('{"supported":false,"unsupported":["La casa de Girona, con Marta."]}')

    expect(await getReply(INPUT)).toBeNull()
    expect(callAiRawSpy).toHaveBeenCalledTimes(2)
    expect(verifySpy).toHaveBeenCalledTimes(2)
  })

  it.each([
    ['null', null],
    ['malformed json', '{"supported":'],
    ['a thrown error', new Error('boom')],
  ])('Given the verifier returns %s, should fall back to the lexical guard', async (_label, outcome) => {
    if (outcome instanceof Error) verifySpy.mockImplementation(async () => { throw outcome })
    else verifySpy.mockResolvedValue(outcome)
    callAiRawSpy.mockResolvedValueOnce(good)
    expect(await getReply(INPUT)).toBe('La casa de Girona, con Marta.')

    callAiRawSpy.mockReset().mockResolvedValue(JSON.stringify({ text: 'La casa de Girona trae claridad.' }))
    expect(await getReply(INPUT)).toBeNull()
  })

  it('Given a hard-rule failure, should not spend a verifier call', async () => {
    callAiRawSpy.mockResolvedValue(withQuestion)

    expect(await getReply(INPUT)).toBeNull()
    expect(verifySpy).not.toHaveBeenCalled()
  })

  it('Given a wrong-language first answer, should take the second attempt', async () => {
    callAiRawSpy.mockResolvedValueOnce(wrongLanguage).mockResolvedValueOnce(good)

    expect(await getReply(INPUT)).toBe('La casa de Girona, con Marta.')
    expect(callAiRawSpy).toHaveBeenCalledTimes(2)
  })

  it('Given an answer carrying a question twice, should give null after two attempts', async () => {
    callAiRawSpy.mockResolvedValue(withQuestion)

    expect(await getReply(INPUT)).toBeNull()
    expect(callAiRawSpy).toHaveBeenCalledTimes(2)
  })

  it('Given two guard-invalid answers, should give null after two attempts', async () => {
    callAiRawSpy.mockResolvedValue(invalidDecision)

    expect(await getReply(INPUT)).toBeNull()
    expect(callAiRawSpy).toHaveBeenCalledTimes(2)
  })

  it('Given invented content first, should serve a grounded second attempt', async () => {
    callAiRawSpy.mockResolvedValueOnce(JSON.stringify({ text: 'La casa de Girona trae claridad.' })).mockResolvedValueOnce(good)

    expect(await getReply(INPUT)).toBe('La casa de Girona, con Marta.')
    expect(callAiRawSpy).toHaveBeenCalledTimes(2)
  })

  it('Given invented content twice, should return null for the canned fallback', async () => {
    callAiRawSpy.mockResolvedValue(JSON.stringify({ text: 'La casa de Girona trae claridad.' }))

    expect(await getReply(INPUT)).toBeNull()
    expect(callAiRawSpy).toHaveBeenCalledTimes(2)
  })

  it('Given a rejected first attempt, should make the same two calls and name the failed rule only in the second', async () => {
    const entryInput = { ...INPUT, entry: 'Voy a devolver la caja.', replyNow: 'Necesito unos días.' }
    callAiRawSpy
      .mockResolvedValueOnce(JSON.stringify({ text: 'Necesitas unos días para devolver la caja.' }))
      .mockResolvedValueOnce(JSON.stringify({ text: 'Necesitas unos días.' }))

    expect(await getReply(entryInput)).toBe('Necesitas unos días.')
    expect(callAiRawSpy).toHaveBeenCalledTimes(2)
    const first = callAiRawSpy.mock.calls[0]?.[1] as string
    const second = callAiRawSpy.mock.calls[1]?.[1] as string
    expect(first).not.toContain('rejected')
    expect(second.startsWith(first)).toBe(true)
    expect(second).toContain('Your previous answer was rejected: it added a purpose that Reply now did not state')
    expect(callAiRawSpy.mock.calls[1]?.[0]).toBe(callAiRawSpy.mock.calls[0]?.[0])
  })

  it('Given a first attempt in the wrong language, should say so in the second', async () => {
    callAiRawSpy.mockResolvedValueOnce(wrongLanguage).mockResolvedValueOnce(good)

    await getReply(INPUT)

    expect(callAiRawSpy.mock.calls[1]?.[1]).toContain('not written in the language of the entry')
  })

  it('Given a first attempt that is not even JSON, should resample with the same prompt', async () => {
    callAiRawSpy.mockResolvedValueOnce('nope').mockResolvedValueOnce(good)

    await getReply(INPUT)

    expect(callAiRawSpy.mock.calls[1]?.[1]).toBe(callAiRawSpy.mock.calls[0]?.[1])
  })

  it('Given two rejected attempts, should still stop after two calls', async () => {
    callAiRawSpy.mockResolvedValue(JSON.stringify({ text: 'Necesitas unos días para devolver la caja.' }))

    expect(await getReply({ ...INPUT, entry: 'Voy a devolver la caja.', replyNow: 'Necesito unos días.' })).toBeNull()
    expect(callAiRawSpy).toHaveBeenCalledTimes(2)
  })

  it('Given a first attempt that left under 4 s, should not make a second', async () => {
    callAiRawSpy.mockResolvedValue(wrongLanguage)

    expect(await getReply(INPUT, undefined, clock(9000))).toBeNull()
    expect(callAiRawSpy).toHaveBeenCalledTimes(1)
  })

  it('Given a thrown timeout, should retry once and then give null', async () => {
    callAiRawSpy.mockRejectedValue(Object.assign(new Error('t'), { name: 'TimeoutError' }))

    expect(await getReply(INPUT)).toBeNull()
    expect(callAiRawSpy).toHaveBeenCalledTimes(2)
  })

  it('Given a 429, should give null without a second attempt', async () => {
    callAiRawSpy.mockRejectedValue(new RateLimitedError())

    expect(await getReply(INPUT)).toBeNull()
    expect(callAiRawSpy).toHaveBeenCalledTimes(1)
  })

  it('Given no AI configured, should make no call', async () => {
    isAiConfiguredSpy.mockReturnValue(false)

    expect(await getReply(INPUT)).toBeNull()
    expect(callAiRawSpy).not.toHaveBeenCalled()
  })
})
