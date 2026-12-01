import { beforeEach, describe, expect, it, vi } from 'vitest'

const factGetOne = vi.fn()
const recentLive = vi.fn()
const loadEarlierPassages = vi.fn()
const loadLiveLabelRefs = vi.fn()
const loadSeenObservations = vi.fn()

vi.mock('../../insights/repositories/user-memory-fact.repository', () => ({
  UserMemoryFactRepository: class {
    getOne = factGetOne
  },
}))
vi.mock('../repositories/user-label.repository', () => ({
  UserLabelRepository: class {
    recentLive = recentLive
  },
}))
vi.mock('../../insights/use-cases/_reading-earlier', () => ({
  loadEarlierPassages,
  whenWordsOf: (earlier: string) => `when ${earlier}`,
}))
vi.mock('../../insights/use-cases/_reading-labels', () => ({ loadLiveLabelRefs }))
vi.mock('../../awareness/load-seen-observations', () => ({ loadSeenObservations }))

const { loadReplyAnswerContext, OTHER_LABELS_MAX } = await import('./_reply-answer-context')

const INPUT = {
  userId: 'user-1',
  entry: { id: 'e1', reflection: 'Hablé con Marta del trabajo.', capturedAt: new Date('2026-10-21T10:00:00Z'), localDayKey: '2026-10-21' },
  locale: 'es' as const,
  now: new Date('2026-10-21T10:05:00Z'),
}

const ref = (id: string, kind: string, key: string, display: string | null) => ({ id, kind, key, display, phrases: [] })

const liveOther = (id: string, kind: string, key: string, display: string | null, themes: string[] = []) => ({
  id,
  kind,
  key,
  display,
  mentions: [
    { mention: display ?? key, span: `Con ${display ?? key} fue.`, moodEntry: { reflection: `Hoy. Con ${display ?? key} fue. Nada más.`, memoryFact: { themes } } },
  ],
})

beforeEach(() => {
  for (const mock of [factGetOne, recentLive, loadEarlierPassages, loadLiveLabelRefs, loadSeenObservations]) mock.mockReset()
  factGetOne.mockResolvedValue({ keywords: ['Marta'], themes: ['conflict'] })
  loadLiveLabelRefs.mockResolvedValue(new Map([['e1', [ref('l1', 'person', 'marta', 'Marta'), ref('l2', 'theme', 'conflict', null)]]]))
  recentLive.mockResolvedValue([])
  loadEarlierPassages.mockResolvedValue([])
  loadSeenObservations.mockResolvedValue([])
})

describe('[loadReplyAnswerContext]', () => {
  it('Given labels on this entry and others, should name this entry first then up to eight others without repeats', async () => {
    recentLive.mockResolvedValue([
      liveOther('l3', 'person', 'luis', 'Luis'),
      liveOther('l4', 'person', 'marta2', 'Marta'),
      ...Array.from({ length: 12 }, (_, index) => liveOther(`p${index}`, 'place', `p${index}`, `Lugar ${index}`)),
    ])

    const { labels } = await loadReplyAnswerContext(INPUT)

    expect(labels.slice(0, 3)).toEqual(['Marta', 'los conflictos', 'Luis'])
    expect(labels).toHaveLength(2 + OTHER_LABELS_MAX)
    expect(new Set(labels).size).toBe(labels.length)
    expect(recentLive).toHaveBeenCalledWith('user-1', ['l1', 'l2'], 'e1', expect.any(Number))
  })

  it('Given another label whose theme left the memory fact or whose words left the text, should not name it', async () => {
    const stale = liveOther('t1', 'theme', 'work', null, [])
    const goneText = {
      ...liveOther('l9', 'person', 'ana', 'Ana'),
      mentions: [{ mention: 'Ana', span: 'Vi a Ana.', moodEntry: { reflection: 'Otro texto distinto.', memoryFact: { themes: [] } } }],
    }
    const stillTheme = liveOther('t2', 'theme', 'conflict', null, ['conflict'])
    recentLive.mockResolvedValue([stale, goneText, stillTheme])

    const { labels } = await loadReplyAnswerContext(INPUT)

    expect(labels).toEqual(['Marta', 'los conflictos'])
  })

  it('Given earlier passages, should pass the selector this entry labels and keywords and phrase when in words', async () => {
    loadEarlierPassages.mockResolvedValue([
      { moodEntryId: 'e0', capturedAt: new Date(), localDayKey: '2026-10-07', sentences: ['Marta me llamó.'] },
    ])

    const { earlier } = await loadReplyAnswerContext(INPUT)

    expect(earlier).toEqual([{ when: 'when 2026-10-07', sentences: ['Marta me llamó.'] }])
    expect(loadEarlierPassages).toHaveBeenCalledWith(
      expect.objectContaining({ purpose: 'evidence', keywords: ['Marta'], labels: expect.arrayContaining([expect.objectContaining({ id: 'l1' })]) }),
    )
  })

  it('Given seen observations, should carry them as the awareness loader rendered them', async () => {
    loadSeenObservations.mockResolvedValue([{ sentence: 'Frase.', evidence: 'de 3 registros' }])

    const { observations } = await loadReplyAnswerContext(INPUT)

    expect(observations).toEqual([{ sentence: 'Frase.', evidence: 'de 3 registros' }])
    expect(loadSeenObservations).toHaveBeenCalledWith('user-1', 'es', '2026-10-21', undefined)
  })

  it('Given a failing label, passage or fact read, should still return what the others gave', async () => {
    factGetOne.mockRejectedValue(new Error('down'))
    recentLive.mockRejectedValue(new Error('down'))
    loadEarlierPassages.mockRejectedValue(new Error('down'))

    const context = await loadReplyAnswerContext(INPUT)

    expect(context.earlier).toEqual([])
    expect(context.labels).toEqual(['Marta', 'los conflictos'])
  })
})
