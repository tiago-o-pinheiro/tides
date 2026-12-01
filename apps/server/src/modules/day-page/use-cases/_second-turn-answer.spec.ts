import { beforeEach, describe, expect, it, vi } from 'vitest'

const loadReplyAnswerContext = vi.fn()
const getReplyAnswer = vi.fn()

vi.mock('./_reply-answer-context', () => ({ loadReplyAnswerContext }))
vi.mock('../../../services/ai/reply/get-reply-answer', () => ({ getReplyAnswer }))

const { answerSecondTurn } = await import('./_second-turn-answer')

const INPUT = {
  userId: 'user-1',
  entry: { id: 'e1', reflection: 'Texto.', capturedAt: new Date(), localDayKey: '2026-10-21' },
  reading: { title: 'Título', paragraphs: ['Uno.'], question: null },
  turnOne: { text: 'Primera.', answer: null },
  turnTwoText: 'Segunda.',
  locale: 'es' as const,
  now: new Date(),
}

beforeEach(() => {
  loadReplyAnswerContext.mockReset().mockResolvedValue({ labels: ['Marta'], earlier: [], observations: [] })
  getReplyAnswer.mockReset().mockResolvedValue('Respuesta.')
})

describe('[answerSecondTurn]', () => {
  it('Given a context, should hand the whole exchange to the answer call', async () => {
    expect(await answerSecondTurn(INPUT)).toBe('Respuesta.')
    expect(getReplyAnswer.mock.calls[0]?.[0]).toEqual({
      locale: 'es',
      entry: 'Texto.',
      reading: INPUT.reading,
      turnOne: { reply: 'Primera.', answer: null },
      turnTwo: 'Segunda.',
      labels: ['Marta'],
      earlier: [],
      observations: [],
    })
  })

  it('Given any failure, should answer null so the canned line stands', async () => {
    getReplyAnswer.mockRejectedValue(new Error('boom'))
    expect(await answerSecondTurn(INPUT)).toBeNull()
    loadReplyAnswerContext.mockRejectedValue(new Error('boom'))
    expect(await answerSecondTurn(INPUT)).toBeNull()
  })
})
