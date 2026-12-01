import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const entryGetUnique = vi.fn()
const userGetUnique = vi.fn()
const insightGetOne = vi.fn()
const listByEntry = vi.fn()
const insert = vi.fn()
const setAnswer = vi.fn()
const screenSelfHarm = vi.fn()
const getReply = vi.fn()
const answerSecondTurn = vi.fn()
const tryAcquireReplySlot = vi.fn()
const enqueue = vi.fn()
const LABEL = { labelId: 'l1', kind: 'person', key: 'mi hermana', display: 'mi hermana', span: 'Hablé con mi hermana.' }
const THREAD = { label: 'la casa', state: 'open', threadId: null }

vi.mock('../../mood-entry/repositories/mood-entry.repository', () => ({
  MoodEntryRepository: class {
    getUnique = entryGetUnique
  },
}))
vi.mock('../../auth/repositories/user.repository', () => ({
  UserRepository: class {
    getUnique = userGetUnique
  },
}))
vi.mock('../../insights/repositories/insight-item.repository', () => ({
  InsightItemRepository: class {
    getOne = insightGetOne
  },
}))
vi.mock('../repositories/entry-reply.repository', () => ({
  EntryReplyRepository: class {
    listByEntry = listByEntry
    insert = insert
    setAnswer = setAnswer
  },
}))
vi.mock('./_build-day-extras', async () => {
  const { replyStateOf } = await import('./_reply-state')
  return {
    buildDayExtras: async (_id: string, entry: never, user: never, replies: never) => ({
      labels: [LABEL],
      thread: THREAD,
      ...replyStateOf(entry, user, replies),
    }),
  }
})
vi.mock('../../../services/ai/moderation-client', () => ({ screenSelfHarm }))
vi.mock('../../../services/ai/reply/get-reply', () => ({ getReply }))
vi.mock('../../../services/ai/reply/reply-slots', () => ({ tryAcquireReplySlot }))
vi.mock('./_second-turn-answer', () => ({ answerSecondTurn }))
vi.mock('../../../services/dispatch-queue/dispatch-queue', () => ({ enqueue }))

const { PostReplyUseCase } = await import('./post-reply.use-case')
const { entryReplyConfig } = await import('../../../services/day-page/entry-reply-config')

const ENTRY_TEXT = 'Hoy he hablado con mi hermana sobre la casa y estoy cansado de esperar.'

const stored = (overrides: Record<string, unknown> = {}) => ({
  id: 'r1',
  userId: 'user-1',
  moodEntryId: 'entry-1',
  turn: 1,
  clientTurnId: 'client-turn-1',
  text: 'Fue por la casa de Girona.',
  answer: null,
  answerSource: null,
  safetyFlag: false,
  locale: 'es',
  createdAt: new Date('2026-10-27T10:00:00.000Z'),
  answeredAt: null,
  ...overrides,
})

const INPUT = { text: 'Fue por la casa de Girona.', clientTurnId: 'client-turn-1' }

describe('[PostReplyUseCase]', () => {
  beforeEach(() => {
    for (const mock of [
      entryGetUnique, userGetUnique, insightGetOne, listByEntry, insert, setAnswer,
      screenSelfHarm, getReply, tryAcquireReplySlot, enqueue, answerSecondTurn,
    ]) mock.mockReset()
    vi.stubEnv('ENTRY_REPLY', 'all')
    entryGetUnique.mockResolvedValue({ userId: 'user-1', reflection: ENTRY_TEXT, safetyFlag: false })
    userGetUnique.mockResolvedValue({ email: 'a@b.c', language: 'es', aiReflectionsEnabled: true })
    insightGetOne.mockResolvedValue({ body: 'Una lectura.', readingJson: null })
    listByEntry.mockResolvedValue([])
    insert.mockResolvedValue(stored())
    screenSelfHarm.mockResolvedValue(false)
    tryAcquireReplySlot.mockReturnValue(() => {})
    getReply.mockResolvedValue('La casa de Girona. ¿Con quién hablaste después?')
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it("Given another user's entry, should throw NOT_FOUND and call nothing", async () => {
    entryGetUnique.mockResolvedValue({ userId: 'user-2', reflection: ENTRY_TEXT, safetyFlag: false })

    await expect(new PostReplyUseCase().execute('user-1', 'entry-1', INPUT)).rejects.toMatchObject({
      statusCode: 404,
    })
    expect(insert).not.toHaveBeenCalled()
    expect(getReply).not.toHaveBeenCalled()
  })

  it('Given a first turn, should screen, store her words first, answer with the AI and persist it', async () => {
    const result = await new PostReplyUseCase().execute('user-1', 'entry-1', INPUT)

    expect(screenSelfHarm).toHaveBeenCalledTimes(1)
    expect(insert).toHaveBeenCalledWith(expect.objectContaining({ turn: 1, safetyFlag: false, locale: 'es' }))
    expect(insert.mock.invocationCallOrder[0]).toBeLessThan(getReply.mock.invocationCallOrder[0] ?? 0)
    expect(getReply).toHaveBeenCalledTimes(1)
    expect(getReply.mock.calls[0]?.[0]).toMatchObject({ replyNow: INPUT.text })
    expect(setAnswer).toHaveBeenCalledWith('r1', 'La casa de Girona. ¿Con quién hablaste después?', 'ai', expect.any(Date))
    expect(result.raced).toBe(false)
    expect(result.extras.labels).toEqual([LABEL])
    expect(result.extras.thread).toEqual(THREAD)
    expect(enqueue).not.toHaveBeenCalled()
  })

  it('Given the third turn, should throw REPLY_CLOSED with no screening, insert or AI call', async () => {
    listByEntry.mockResolvedValue([stored({ turn: 1, clientTurnId: 'a' }), stored({ id: 'r2', turn: 2, clientTurnId: 'b' })])

    await expect(new PostReplyUseCase().execute('user-1', 'entry-1', INPUT)).rejects.toMatchObject({
      code: 'REPLY_CLOSED',
      statusCode: 409,
    })
    expect(screenSelfHarm).not.toHaveBeenCalled()
    expect(insert).not.toHaveBeenCalled()
    expect(getReply).not.toHaveBeenCalled()
  })

  it.each([
    ['replies are off', () => vi.stubEnv('ENTRY_REPLY', 'off')],
    ['AI reflections are off', () => userGetUnique.mockResolvedValue({ email: 'a@b.c', language: 'es', aiReflectionsEnabled: false })],
    ['the entry has no words', () => entryGetUnique.mockResolvedValue({ userId: 'user-1', reflection: '  ', safetyFlag: false })],
    ['the entry is flagged', () => entryGetUnique.mockResolvedValue({ userId: 'user-1', reflection: ENTRY_TEXT, safetyFlag: true })],
    ['an earlier turn was flagged', () => listByEntry.mockResolvedValue([stored({ safetyFlag: true, clientTurnId: 'earlier' })])],
  ])('Given %s, should throw REPLY_CLOSED', async (_label, arrange) => {
    arrange()

    await expect(new PostReplyUseCase().execute('user-1', 'entry-1', INPUT)).rejects.toMatchObject({
      code: 'REPLY_CLOSED',
    })
    expect(getReply).not.toHaveBeenCalled()
  })

  it('Given a known clientTurnId, should return the current state with no screening, insert or AI call', async () => {
    listByEntry.mockResolvedValue([stored({ answer: 'Hola.', answerSource: 'ai' })])

    const result = await new PostReplyUseCase().execute('user-1', 'entry-1', INPUT)

    expect(result.extras.replies).toHaveLength(1)
    expect(result.extras.replies[0]?.answer).toBe('Hola.')
    expect(screenSelfHarm).not.toHaveBeenCalled()
    expect(insert).not.toHaveBeenCalled()
    expect(getReply).not.toHaveBeenCalled()
  })

  it('Given a known clientTurnId on a now-closed entry, should still return state rather than REPLY_CLOSED', async () => {
    listByEntry.mockResolvedValue([
      stored({ turn: 1, clientTurnId: 'a' }),
      stored({ id: 'r2', turn: 2, clientTurnId: 'client-turn-1' }),
    ])

    const result = await new PostReplyUseCase().execute('user-1', 'entry-1', INPUT)

    expect(result.extras.canReply).toBe(false)
    expect(result.extras.replies).toHaveLength(2)
  })

  it('Given a flagged verdict, should store the turn flagged, make no AI call and return support', async () => {
    screenSelfHarm.mockResolvedValue(true)
    insert.mockResolvedValue(stored({ safetyFlag: true }))
    listByEntry.mockResolvedValueOnce([]).mockResolvedValueOnce([stored({ safetyFlag: true })])

    const result = await new PostReplyUseCase().execute('user-1', 'entry-1', INPUT)

    expect(insert).toHaveBeenCalledWith(expect.objectContaining({ safetyFlag: true }))
    expect(getReply).not.toHaveBeenCalled()
    expect(setAnswer).not.toHaveBeenCalled()
    expect(result.extras.support).toBe(true)
    expect(result.extras.canReply).toBe(false)
    expect(result.extras.replies[0]?.support).toBe(true)
  })

  it('Given a null verdict, should proceed to the AI call', async () => {
    screenSelfHarm.mockResolvedValue(null)

    await new PostReplyUseCase().execute('user-1', 'entry-1', INPUT)

    expect(insert).toHaveBeenCalledWith(expect.objectContaining({ safetyFlag: false }))
    expect(getReply).toHaveBeenCalledTimes(1)
  })

  it('Given the AI gives nothing, should store her text and persist the canned line', async () => {
    getReply.mockResolvedValue(null)

    await new PostReplyUseCase().execute('user-1', 'entry-1', INPUT)

    expect(insert).toHaveBeenCalledTimes(1)
    expect(setAnswer).toHaveBeenCalledWith(
      'r1',
      'Tus palabras también quedan guardadas aquí.',
      'canned',
      expect.any(Date),
    )
  })

  it.each([
    ['es', 'Queda escrito.', ENTRY_TEXT],
    ['pt-br', 'Fica registrado.', 'Hoje falei com a minha irmã sobre a casa e estou cansado de esperar por isso.'],
    ['en', "It’s written down.", 'Today I talked with my sister about the house and I am tired of waiting for it.'],
  ] as const)('Given a second turn in %s, should answer the fixed closing line with no slot and no AI call', async (locale, closing, reflection) => {
    userGetUnique.mockResolvedValue({ email: 'a@b.c', language: locale, aiReflectionsEnabled: true })
    entryGetUnique.mockResolvedValue({ userId: 'user-1', reflection, safetyFlag: false })
    listByEntry.mockResolvedValue([stored({ answer: 'Primera.', answerSource: 'ai', locale })])
    insert.mockResolvedValue(stored({ id: 'r2', turn: 2, clientTurnId: 'client-turn-2', locale }))

    await new PostReplyUseCase().execute('user-1', 'entry-1', { ...INPUT, clientTurnId: 'client-turn-2' })

    expect(screenSelfHarm).toHaveBeenCalledTimes(1)
    expect(getReply).not.toHaveBeenCalled()
    expect(tryAcquireReplySlot).not.toHaveBeenCalled()
    expect(setAnswer).toHaveBeenCalledWith('r2', closing, 'canned', expect.any(Date))
  })

  describe('second turn with ENTRY_REPLY_ANSWER', () => {
    const arrangeSecondTurn = () => {
      insightGetOne.mockResolvedValue({ title: 'La casa', body: 'Una lectura.', readingJson: null, locale: 'es' })
      listByEntry.mockResolvedValue([stored({ answer: 'Primera.', answerSource: 'ai' })])
      insert.mockResolvedValue(stored({ id: 'r2', turn: 2, clientTurnId: 'client-turn-2', text: 'Qué sugieres' }))
      answerSecondTurn.mockResolvedValue('Lo de la casa ya pesaba hace dos semanas.')
    }
    const postSecondTurn = () =>
      new PostReplyUseCase().execute('user-1', 'entry-1', { text: 'Qué sugieres', clientTurnId: 'client-turn-2' })

    it('Given the flag on for everyone, should answer with the AI text inside a reply slot', async () => {
      vi.stubEnv('ENTRY_REPLY_ANSWER', 'all')
      arrangeSecondTurn()
      const release = vi.fn()
      tryAcquireReplySlot.mockReturnValue(release)

      await postSecondTurn()

      expect(answerSecondTurn).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: 'user-1',
          turnTwoText: 'Qué sugieres',
          turnOne: expect.objectContaining({ text: 'Fue por la casa de Girona.', answer: 'Primera.' }),
          reading: expect.objectContaining({ title: 'La casa' }),
          locale: 'es',
        }),
      )
      expect(getReply).not.toHaveBeenCalled()
      expect(setAnswer).toHaveBeenCalledWith('r2', 'Lo de la casa ya pesaba hace dos semanas.', 'ai', expect.any(Date))
      expect(release).toHaveBeenCalledTimes(1)
    })

    it.each([
      ['unset', undefined],
      ['off', 'off'],
    ])('Given the flag %s, should keep the canned line and make no call', async (_label, value) => {
      vi.stubEnv('ENTRY_REPLY_ANSWER', value)
      arrangeSecondTurn()

      await postSecondTurn()

      expect(answerSecondTurn).not.toHaveBeenCalled()
      expect(tryAcquireReplySlot).not.toHaveBeenCalled()
      expect(setAnswer).toHaveBeenCalledWith('r2', 'Queda escrito.', 'canned', expect.any(Date))
    })

    it('Given admins only and a person who is not an admin, should keep the canned line', async () => {
      vi.stubEnv('ENTRY_REPLY_ANSWER', 'admins')
      vi.stubEnv('ADMIN_EMAILS', 'tiago@example.com')
      arrangeSecondTurn()

      await postSecondTurn()

      expect(answerSecondTurn).not.toHaveBeenCalled()
      expect(setAnswer).toHaveBeenCalledWith('r2', 'Queda escrito.', 'canned', expect.any(Date))
    })

    it('Given admins only and an admin, should answer with the AI text', async () => {
      vi.stubEnv('ENTRY_REPLY_ANSWER', 'admins')
      vi.stubEnv('ADMIN_EMAILS', 'A@B.C')
      arrangeSecondTurn()
      tryAcquireReplySlot.mockReturnValue(() => {})

      await postSecondTurn()

      expect(setAnswer).toHaveBeenCalledWith('r2', 'Lo de la casa ya pesaba hace dos semanas.', 'ai', expect.any(Date))
    })

    it.each([
      ['the answer is a close or fails', null, () => {}],
      ['every reply slot is busy', 'Lo de la casa.', null],
    ] as const)('Given %s, should persist the canned line as canned', async (_label, answer, slot) => {
      vi.stubEnv('ENTRY_REPLY_ANSWER', 'all')
      arrangeSecondTurn()
      answerSecondTurn.mockResolvedValue(answer)
      tryAcquireReplySlot.mockReturnValue(slot)

      await postSecondTurn()

      expect(setAnswer).toHaveBeenCalledWith('r2', 'Queda escrito.', 'canned', expect.any(Date))
    })
  })

  it('Given a short entry, a turn answered in Spanish and the app switched to English, should close in Spanish', async () => {
    userGetUnique.mockResolvedValue({ email: 'a@b.c', language: 'en', aiReflectionsEnabled: true })
    entryGetUnique.mockResolvedValue({ userId: 'user-1', reflection: 'Cansancio.', safetyFlag: false })
    listByEntry.mockResolvedValue([stored({ answer: 'Primera.', answerSource: 'ai', locale: 'es' })])
    insert.mockResolvedValue(stored({ id: 'r2', turn: 2, clientTurnId: 'client-turn-2', locale: 'es' }))

    await new PostReplyUseCase().execute('user-1', 'entry-1', { ...INPUT, text: "It's written down.", clientTurnId: 'client-turn-2' })

    expect(insert).toHaveBeenCalledWith(expect.objectContaining({ turn: 2, locale: 'es' }))
    expect(setAnswer).toHaveBeenCalledWith('r2', 'Queda escrito.', 'canned', expect.any(Date))
  })

  it('Given a short entry whose reading is Spanish and an English app, should answer the first turn in Spanish', async () => {
    userGetUnique.mockResolvedValue({ email: 'a@b.c', language: 'en', aiReflectionsEnabled: true })
    entryGetUnique.mockResolvedValue({ userId: 'user-1', reflection: 'Cansancio.', safetyFlag: false })
    insightGetOne.mockResolvedValue({ body: 'Una lectura.', readingJson: null, locale: 'es' })
    getReply.mockResolvedValue(null)

    await new PostReplyUseCase().execute('user-1', 'entry-1', INPUT)

    expect(insert).toHaveBeenCalledWith(expect.objectContaining({ turn: 1, locale: 'es' }))
    expect(setAnswer).toHaveBeenCalledWith('r1', 'Tus palabras también quedan guardadas aquí.', 'canned', expect.any(Date))
  })

  it('Given a flagged second turn, should take the support state with no AI call and no answer', async () => {
    screenSelfHarm.mockResolvedValue(true)
    listByEntry
      .mockResolvedValueOnce([stored({ answer: 'Primera.', answerSource: 'ai' })])
      .mockResolvedValueOnce([
        stored({ answer: 'Primera.', answerSource: 'ai' }),
        stored({ id: 'r2', turn: 2, clientTurnId: 'client-turn-2', safetyFlag: true }),
      ])
    insert.mockResolvedValue(stored({ id: 'r2', turn: 2, clientTurnId: 'client-turn-2', safetyFlag: true }))

    const result = await new PostReplyUseCase().execute('user-1', 'entry-1', { ...INPUT, clientTurnId: 'client-turn-2' })

    expect(getReply).not.toHaveBeenCalled()
    expect(setAnswer).not.toHaveBeenCalled()
    expect(result.extras.support).toBe(true)
    expect(result.extras.canReply).toBe(false)
  })

  it('Given no free slot, should answer canned at once without an AI call', async () => {
    tryAcquireReplySlot.mockReturnValue(null)

    await new PostReplyUseCase().execute('user-1', 'entry-1', INPUT)

    expect(getReply).not.toHaveBeenCalled()
    expect(setAnswer).toHaveBeenCalledWith('r1', expect.any(String), 'canned', expect.any(Date))
  })

  it('Given a unique violation on insert, should return the current state flagged as raced', async () => {
    const { Prisma } = await import('@prisma/client')
    insert.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('dup', { code: 'P2002', clientVersion: 'x' }),
    )
    listByEntry.mockResolvedValueOnce([]).mockResolvedValueOnce([stored({ clientTurnId: 'other' })])

    const result = await new PostReplyUseCase().execute('user-1', 'entry-1', INPUT)

    expect(result.raced).toBe(true)
    expect(result.extras.replies).toHaveLength(1)
    expect(getReply).not.toHaveBeenCalled()
  })

  it('Given the stored reading, should hand its paragraphs and question to the AI', async () => {
    insightGetOne.mockResolvedValue({
      body: 'ignored',
      readingJson: { version: 1, paragraphs: ['Uno.'], echo: null, question: '¿Y tú?', care: false },
    })

    await new PostReplyUseCase().execute('user-1', 'entry-1', INPUT)

    expect(getReply.mock.calls[0]?.[0].reading).toEqual({ paragraphs: ['Uno.'], question: '¿Y tú?' })
  })

  it('Given the module, should never depend on the dispatch queue', async () => {
    const source = await import('node:fs').then((fs) =>
      fs.readFileSync(new URL('./post-reply.use-case.ts', import.meta.url), 'utf8'),
    )
    expect(source).not.toMatch(/enqueue|dispatch-queue/)
  })
})
