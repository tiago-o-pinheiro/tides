import { Writable } from 'node:stream'
import { FormatRegistry } from '@sinclair/typebox'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Fastify from 'fastify'
import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox'
import { StatusCodes } from 'http-status-codes'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))
FormatRegistry.Set('date', (value) => /^\d{4}-\d{2}-\d{2}$/.test(value))

const spies = vi.hoisted(() => ({
  verifyAccessToken: vi.fn(),
  userGetUnique: vi.fn(),
  sessionUpdateMany: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  getMany: vi.fn(),
}))

vi.mock('../../../services/auth/jwt', () => ({ verifyAccessToken: spies.verifyAccessToken }))

vi.mock('../../auth/repositories/user.repository', () => ({
  UserInclude: {},
  UserRepository: class {
    getUnique = spies.userGetUnique
  },
}))

vi.mock('../../auth/repositories/session.repository', () => ({
  SessionInclude: {},
  SessionRepository: class {
    updateMany = spies.sessionUpdateMany
  },
}))

vi.mock('../use-cases/create-dream-entry.use-case', () => ({
  CreateDreamEntryUseCase: class {
    execute = spies.create
  },
}))

vi.mock('../use-cases/update-dream-entry.use-case', () => ({
  UpdateDreamEntryUseCase: class {
    execute = spies.update
  },
}))

vi.mock('../use-cases/get-dream-entries.use-case', () => ({
  GetDreamEntriesUseCase: class {
    execute = spies.getMany
  },
}))

import { dreamEntryRouter } from './dream-entry.router'
import { registerErrorHandler } from '../../../server/api-error-handler/api-error-handler'
import { LOG_REDACTION } from '../../../server/api-logger/api-logger'

const AUTH = { authorization: 'Bearer a-valid-access-token' }
const DAY = '?from=2026-10-08T22:00:00.000Z&to=2026-10-09T22:00:00.000Z'

const DREAM = {
  id: 'dream-1',
  userId: 'user-1',
  localDayKey: '2026-10-09',
  capturedAt: '2026-10-09T07:29:00.000Z',
  moodSlot: 3,
  descriptor: 'calm',
  text: 'every door opens onto the sea',
  createdAt: '2026-10-09T07:29:01.000Z',
  updatedAt: '2026-10-09T07:29:01.000Z',
}

const CREATE_BODY = {
  moodSlot: 3,
  descriptor: 'calm',
  text: 'every door opens onto the sea',
  capturedAt: '2026-10-09T07:29:00.000Z',
}

const inject = async (
  method: 'GET' | 'POST' | 'PATCH',
  url: string,
  payload?: Record<string, unknown>,
  headers: Record<string, string> = AUTH,
) => {
  const baseApp = Fastify({ logger: false })
  registerErrorHandler(baseApp)
  const app = baseApp.withTypeProvider<TypeBoxTypeProvider>()
  await app.register(dreamEntryRouter, { prefix: '/dreams' })
  await baseApp.ready()
  const response = await baseApp.inject({
    method,
    url,
    headers,
    ...(payload ? { payload } : {}),
  })
  await baseApp.close()
  return response
}

const injectLoggingEveryBody = async (
  method: 'POST' | 'PATCH',
  url: string,
  payload: Record<string, unknown>,
): Promise<string> => {
  const lines: string[] = []
  const stream = new Writable({
    write(chunk, _encoding, callback) {
      lines.push(String(chunk))
      callback()
    },
  })
  const baseApp = Fastify({
    logger: { level: 'trace', redact: { ...LOG_REDACTION, paths: [...LOG_REDACTION.paths] }, stream },
  })
  registerErrorHandler(baseApp)
  baseApp.addHook('preHandler', async (request) => {
    request.log.info({ body: request.body }, 'dream payload')
  })
  const app = baseApp.withTypeProvider<TypeBoxTypeProvider>()
  await app.register(dreamEntryRouter, { prefix: '/dreams' })
  await baseApp.ready()
  await baseApp.inject({ method, url, headers: AUTH, payload })
  await baseApp.close()
  return lines.join('')
}

describe('[dreamEntryRouter]', () => {
  beforeEach(() => {
    spies.verifyAccessToken.mockReset().mockResolvedValue({ userId: 'user-1', tokenVersion: 1 })
    spies.userGetUnique.mockReset().mockResolvedValue({ tokenVersion: 1 })
    spies.sessionUpdateMany.mockReset().mockResolvedValue({ count: 0 })
    spies.create.mockReset().mockResolvedValue(DREAM)
    spies.update.mockReset().mockResolvedValue(DREAM)
    spies.getMany.mockReset().mockResolvedValue([DREAM])
  })

  it('Given a dream and its local day, should keep it and answer 201 with the dream', async () => {
    const response = await inject('POST', `/dreams${DAY}`, CREATE_BODY)

    expect(response.statusCode).toBe(StatusCodes.CREATED)
    expect(response.json()).toEqual(DREAM)
    expect(spies.create.mock.calls[0]?.slice(0, 3)).toEqual([
      'user-1',
      CREATE_BODY,
      { from: '2026-10-08T22:00:00.000Z', to: '2026-10-09T22:00:00.000Z' },
    ])
  })

  it('Given no session, should refuse every dream route', async () => {
    spies.verifyAccessToken.mockRejectedValue(new Error('no token'))

    const reads = await inject('GET', '/dreams', undefined, {})
    const writes = await inject('POST', `/dreams${DAY}`, CREATE_BODY, {})

    expect(reads.statusCode).toBe(StatusCodes.UNAUTHORIZED)
    expect(writes.statusCode).toBe(StatusCodes.UNAUTHORIZED)
    expect(spies.getMany).not.toHaveBeenCalled()
    expect(spies.create).not.toHaveBeenCalled()
  })

  it('Given a dream longer than 5,000 characters, should refuse it before the use-case', async () => {
    const response = await inject('POST', `/dreams${DAY}`, { ...CREATE_BODY, text: 'a'.repeat(5001) })

    expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST)
    expect(spies.create).not.toHaveBeenCalled()
  })

  it('Given a dream with no text, should refuse it before the use-case', async () => {
    const { text: _text, ...withoutText } = CREATE_BODY
    const response = await inject('POST', `/dreams${DAY}`, withoutText)

    expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST)
    expect(spies.create).not.toHaveBeenCalled()
  })

  it("Given an edit of today's dream, should pass the id, the change and the day", async () => {
    const response = await inject('PATCH', `/dreams/dream-1${DAY}`, { text: 'a door' })

    expect(response.statusCode).toBe(StatusCodes.OK)
    expect(spies.update.mock.calls[0]?.slice(0, 3)).toEqual(['user-1', 'dream-1', { text: 'a door' }])
  })

  it('Given a day-key span, should list the dreams inside it', async () => {
    const response = await inject('GET', '/dreams?from=2026-10-01&to=2026-10-09')

    expect(response.statusCode).toBe(StatusCodes.OK)
    expect(response.json()).toEqual([DREAM])
    expect(spies.getMany).toHaveBeenCalledWith('user-1', { from: '2026-10-01', to: '2026-10-09' })
  })

  it('Given a span that is not a day key, should refuse it', async () => {
    const response = await inject('GET', '/dreams?from=yesterday')

    expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST)
  })

  it('Given a stored dream, should answer with exactly the dream keys and nothing more', async () => {
    spies.getMany.mockResolvedValue([{ ...DREAM, safetyFlag: false, intensity: 3 }])

    const response = await inject('GET', '/dreams')

    expect(Object.keys(response.json()[0]).sort()).toEqual(Object.keys(DREAM).sort())
  })
})

describe('[dreamEntryRouter] dream text never reaches a log line', () => {
  const DREAMT = 'a staircase that keeps descending into warm water'

  beforeEach(() => {
    spies.verifyAccessToken.mockReset().mockResolvedValue({ userId: 'user-1', tokenVersion: 1 })
    spies.userGetUnique.mockReset().mockResolvedValue({ tokenVersion: 1 })
    spies.sessionUpdateMany.mockReset().mockResolvedValue({ count: 0 })
    spies.create.mockReset().mockResolvedValue({ ...DREAM, text: DREAMT })
    spies.update.mockReset().mockResolvedValue({ ...DREAM, text: DREAMT })
  })

  it('Given a POST body logged whole, should censor the dream and keep the rest', async () => {
    const log = await injectLoggingEveryBody('POST', `/dreams${DAY}`, { ...CREATE_BODY, text: DREAMT })

    expect(log).not.toContain(DREAMT)
    expect(log).toContain(`"text":"${LOG_REDACTION.censor}"`)
    expect(log).toContain('"descriptor":"calm"')
  })

  it('Given a PATCH body logged whole, should censor the dream', async () => {
    const log = await injectLoggingEveryBody('PATCH', `/dreams/dream-1${DAY}`, { text: DREAMT })

    expect(log).not.toContain(DREAMT)
    expect(log).toContain(`"text":"${LOG_REDACTION.censor}"`)
  })

  it('Given a dream refused for its length, should keep it out of the validation log', async () => {
    const refusedDream = `${DREAMT} `.repeat(120)
    const log = await injectLoggingEveryBody('PATCH', `/dreams/dream-1${DAY}`, { text: refusedDream })

    expect(log).toContain('Validation error')
    expect(log).not.toContain(DREAMT)
  })
})
