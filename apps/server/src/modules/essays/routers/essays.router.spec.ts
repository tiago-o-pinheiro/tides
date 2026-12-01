import { FormatRegistry } from '@sinclair/typebox'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Fastify from 'fastify'
import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox'
import { StatusCodes } from 'http-status-codes'

FormatRegistry.Set('date-time', (value) => /^\d{4}-\d{2}-\d{2}T/.test(value))

type Row = {
  userId: string
  essayId: string
  pinnedAt: Date | null
  dismissedAt: Date | null
  releasedAt?: Date | null
}

const spies = vi.hoisted(() => ({
  verifyAccessToken: vi.fn(),
  userGetUnique: vi.fn(),
  sessionUpdateMany: vi.fn(),
  rows: new Map<string, unknown>(),
  catalog: {
    byLocale: { en: [], es: [], 'pt-br': [] } as Record<string, unknown[]>,
    knownIds: new Set<string>(),
    problems: [] as string[],
  },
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
vi.mock('../adapters/essay-catalog', () => ({ getEssayCatalog: () => spies.catalog }))

type Key = { userId_essayId: { userId: string; essayId: string } }
const keyOf = ({ userId_essayId: { userId, essayId } }: Key) => `${userId}:${essayId}`
const rows = () => spies.rows as Map<string, Row>

vi.mock('../repositories/essay-state.repository', () => ({
  EssayStateRepository: class {
    getUnique = async ({ where }: { where: Key }) => rows().get(keyOf(where)) ?? null
    getMany = async ({ where }: { where: { userId: string } }) =>
      [...rows().values()]
        .filter((row) => row.userId === where.userId && (row.pinnedAt || row.dismissedAt || row.releasedAt))
        .sort((a, b) => a.essayId.localeCompare(b.essayId))
    upsert = async ({
      where,
      create,
      update,
    }: {
      where: Key
      create: Row
      update: Partial<Row>
    }) => {
      const existing = rows().get(keyOf(where))
      const next = existing ? { ...existing, ...update } : { releasedAt: null, ...create }
      rows().set(keyOf(where), next)
      return next
    }
    delete = async ({ where }: { where: Key }) => {
      const gone = rows().get(keyOf(where))
      rows().delete(keyOf(where))
      return gone
    }
    updateMany = async ({
      where,
      data,
    }: {
      where: { userId: string; releasedAt: { lt: Date } }
      data: Partial<Row>
    }) => {
      for (const [key, row] of rows()) {
        if (row.userId === where.userId && row.releasedAt && row.releasedAt < where.releasedAt.lt) {
          rows().set(key, { ...row, ...data })
        }
      }
      return { count: 0 }
    }
    deleteMany = async ({ where }: { where: { userId: string } }) => {
      for (const [key, row] of rows()) {
        if (row.userId === where.userId && !row.pinnedAt && !row.dismissedAt && !row.releasedAt) {
          rows().delete(key)
        }
      }
      return { count: 0 }
    }
    update = async ({ where, data }: { where: Key; data: Partial<Row> }) => {
      const next = { ...(rows().get(keyOf(where)) as Row), ...data }
      rows().set(keyOf(where), next)
      return next
    }
  },
}))

import { essaysRouter } from './essays.router'
import { registerErrorHandler } from '../../../server/api-error-handler/api-error-handler'

const AUTH = { authorization: 'Bearer a-valid-access-token' }

const inject = async (
  method: 'GET' | 'PUT' | 'DELETE',
  url: string,
  headers: Record<string, string> = AUTH,
) => {
  const baseApp = Fastify({ logger: false })
  registerErrorHandler(baseApp)
  const app = baseApp.withTypeProvider<TypeBoxTypeProvider>()
  await app.register(essaysRouter, { prefix: '/essays' })
  await baseApp.ready()
  const response = await baseApp.inject({ method, url, headers })
  await baseApp.close()
  return response
}

const FIXTURE_A = { id: 'fixture-a', tags: ['general'], title: 'Fixture essay A', body: 'Fixture body A.' }
const FIXTURE_B = { id: 'fixture-b', tags: ['mood:sad'], title: 'Fixture essay B', body: 'Fixture body B.' }

describe('[essaysRouter] catalog', () => {
  beforeEach(() => {
    spies.verifyAccessToken.mockReset().mockResolvedValue({ userId: 'user-1', tokenVersion: 1 })
    spies.userGetUnique.mockReset().mockResolvedValue({ tokenVersion: 1 })
    spies.sessionUpdateMany.mockReset().mockResolvedValue({ count: 0 })
    spies.rows.clear()
    spies.catalog.byLocale = { en: [FIXTURE_A, FIXTURE_B], es: [FIXTURE_A], 'pt-br': [] }
    spies.catalog.knownIds = new Set(['fixture-a', 'fixture-b'])
  })

  it('Given a locale, should answer its essays with an ETag and a cache policy', async () => {
    const response = await inject('GET', '/essays?locale=en')

    expect(response.statusCode).toBe(StatusCodes.OK)
    expect(response.json()).toEqual({ essays: [FIXTURE_A, FIXTURE_B] })
    expect(response.headers.etag).toMatch(/^"[0-9a-f]{32}"$/)
    expect(response.headers['cache-control']).toContain('must-revalidate')
  })

  it('Given the current ETag, should answer 304 with no body', async () => {
    const first = await inject('GET', '/essays?locale=en')
    const second = await inject('GET', '/essays?locale=en', {
      ...AUTH,
      'if-none-match': String(first.headers.etag),
    })

    expect(second.statusCode).toBe(StatusCodes.NOT_MODIFIED)
    expect(second.body).toBe('')
    expect(second.headers.etag).toBe(first.headers.etag)
  })

  it('Given a stale ETag, should answer the full payload', async () => {
    const response = await inject('GET', '/essays?locale=en', { ...AUTH, 'if-none-match': '"stale"' })
    expect(response.statusCode).toBe(StatusCodes.OK)
  })

  it('Given two locales, should give them different ETags', async () => {
    const en = await inject('GET', '/essays?locale=en')
    const es = await inject('GET', '/essays?locale=es')
    expect(en.headers.etag).not.toBe(es.headers.etag)
  })

  it('Given an essay missing a locale, should not serve it there', async () => {
    const response = await inject('GET', '/essays?locale=es')
    expect(response.json()).toEqual({ essays: [FIXTURE_A] })
  })

  it('Given an empty catalog, should answer an empty list', async () => {
    spies.catalog.byLocale = { en: [], es: [], 'pt-br': [] }
    spies.catalog.knownIds = new Set()

    const response = await inject('GET', '/essays?locale=pt-br')

    expect(response.statusCode).toBe(StatusCodes.OK)
    expect(response.json()).toEqual({ essays: [] })
  })

  it.each(['', '?locale=ca', '?locale=pt-BR', '?locale=fr'])(
    'Given the query "%s", should refuse it rather than fall back',
    async (query) => {
      const response = await inject('GET', `/essays${query}`)
      expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST)
    },
  )

  it('Given no session, should refuse every essay route', async () => {
    spies.verifyAccessToken.mockRejectedValue(new Error('no token'))

    const responses = await Promise.all([
      inject('GET', '/essays?locale=en', {}),
      inject('GET', '/essays/state', {}),
      inject('PUT', '/essays/fixture-a/pin', {}),
      inject('DELETE', '/essays/fixture-a/pin', {}),
      inject('PUT', '/essays/fixture-a/dismiss', {}),
      inject('DELETE', '/essays/fixture-a/dismiss', {}),
    ])

    expect(responses.map((response) => response.statusCode)).toEqual(
      Array(6).fill(StatusCodes.UNAUTHORIZED),
    )
    expect(spies.rows.size).toBe(0)
  })
})

describe('[essaysRouter] state', () => {
  beforeEach(() => {
    spies.verifyAccessToken.mockReset().mockResolvedValue({ userId: 'user-1', tokenVersion: 1 })
    spies.userGetUnique.mockReset().mockResolvedValue({ tokenVersion: 1 })
    spies.sessionUpdateMany.mockReset().mockResolvedValue({ count: 0 })
    spies.rows.clear()
    spies.catalog.knownIds = new Set(['fixture-a', 'fixture-b'])
  })

  it('Given no state, should list none', async () => {
    const response = await inject('GET', '/essays/state')
    expect(response.json()).toEqual({ states: [] })
  })

  it('Given a pin, should keep it and list it', async () => {
    const pinned = await inject('PUT', '/essays/fixture-a/pin')
    const listed = await inject('GET', '/essays/state')

    expect(pinned.statusCode).toBe(StatusCodes.OK)
    expect(pinned.json()).toMatchObject({ essayId: 'fixture-a', dismissedAt: null })
    expect(pinned.json().pinnedAt).toEqual(expect.any(String))
    expect(listed.json().states).toEqual([pinned.json()])
  })

  it('Given a pin repeated, should change nothing — the first moment is kept', async () => {
    const first = await inject('PUT', '/essays/fixture-a/pin')
    const second = await inject('PUT', '/essays/fixture-a/pin')

    expect(second.json()).toEqual(first.json())
    expect(spies.rows.size).toBe(1)
  })

  it('Given a dismissal repeated, should change nothing', async () => {
    const first = await inject('PUT', '/essays/fixture-a/dismiss')
    const second = await inject('PUT', '/essays/fixture-a/dismiss')

    expect(second.json()).toEqual(first.json())
    expect(first.json().dismissedAt).toEqual(expect.any(String))
  })

  it('Given a pinned essay, dismissing it should clear the pin', async () => {
    await inject('PUT', '/essays/fixture-a/pin')
    const dismissed = await inject('PUT', '/essays/fixture-a/dismiss')

    expect(dismissed.json()).toMatchObject({ essayId: 'fixture-a', pinnedAt: null })
    expect(dismissed.json().dismissedAt).toEqual(expect.any(String))
  })

  it('Given a dismissed essay, pinning it should clear the dismissal', async () => {
    await inject('PUT', '/essays/fixture-a/dismiss')
    const pinned = await inject('PUT', '/essays/fixture-a/pin')

    expect(pinned.json()).toMatchObject({ essayId: 'fixture-a', dismissedAt: null })
    expect(pinned.json().pinnedAt).toEqual(expect.any(String))
  })

  it('Given a dismissal undone, should leave the essay with no state and list nothing', async () => {
    await inject('PUT', '/essays/fixture-a/dismiss')
    const undone = await inject('DELETE', '/essays/fixture-a/dismiss')
    const listed = await inject('GET', '/essays/state')

    expect(undone.json()).toEqual({ essayId: 'fixture-a', pinnedAt: null, dismissedAt: null, releasedAt: null })
    expect(listed.json()).toEqual({ states: [] })
  })

  it('Given an unpin, should clear only the pin, and repeating it is harmless', async () => {
    await inject('PUT', '/essays/fixture-a/pin')
    const first = await inject('DELETE', '/essays/fixture-a/pin')
    const second = await inject('DELETE', '/essays/fixture-a/pin')

    expect(first.json()).toMatchObject({ essayId: 'fixture-a', pinnedAt: null, dismissedAt: null })
    expect(second.json()).toEqual(first.json())
  })

  it('Given an unpin or an undo for an essay never touched, should answer the empty state without keeping a row', async () => {
    const unpin = await inject('DELETE', '/essays/fixture-b/pin')
    const undo = await inject('DELETE', '/essays/fixture-b/dismiss')

    expect(unpin.statusCode).toBe(StatusCodes.OK)
    expect(undo.json()).toEqual({ essayId: 'fixture-b', pinnedAt: null, dismissedAt: null, releasedAt: null })
    expect(spies.rows.size).toBe(0)
  })

  it('Given an unknown essay id, should answer 404 on every write and keep nothing', async () => {
    const responses = await Promise.all([
      inject('PUT', '/essays/nope/pin'),
      inject('DELETE', '/essays/nope/pin'),
      inject('PUT', '/essays/nope/dismiss'),
      inject('DELETE', '/essays/nope/dismiss'),
    ])

    expect(responses.map((response) => response.statusCode)).toEqual(Array(4).fill(StatusCodes.NOT_FOUND))
    expect(spies.rows.size).toBe(0)
  })

  it.each(['Bad_Id', 'x--y', 'a'.repeat(65)])('Given the malformed id "%s", should refuse it', async (id) => {
    const response = await inject('PUT', `/essays/${id}/pin`)
    expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST)
  })

  it("Given another user's pin, should not list it", async () => {
    await inject('PUT', '/essays/fixture-a/pin')
    spies.verifyAccessToken.mockResolvedValue({ userId: 'user-2', tokenVersion: 1 })

    const response = await inject('GET', '/essays/state')

    expect(response.json()).toEqual({ states: [] })
  })
})

describe('[essaysRouter] released keeps', () => {
  beforeEach(() => {
    spies.verifyAccessToken.mockReset().mockResolvedValue({ userId: 'user-1', tokenVersion: 1 })
    spies.userGetUnique.mockReset().mockResolvedValue({ tokenVersion: 1 })
    spies.sessionUpdateMany.mockReset().mockResolvedValue({ count: 0 })
    spies.rows.clear()
    spies.catalog.byLocale = { en: [FIXTURE_A], es: [], 'pt-br': [] }
    spies.catalog.knownIds = new Set(['fixture-a'])
  })

  it('Given a keep released with withhold=week, should record when and list it so a later install can see it', async () => {
    await inject('PUT', '/essays/fixture-a/pin')
    const released = await inject('DELETE', '/essays/fixture-a/pin?withhold=week')
    const listed = await inject('GET', '/essays/state')

    expect(released.json()).toMatchObject({ pinnedAt: null, dismissedAt: null })
    expect(released.json().releasedAt).toEqual(expect.any(String))
    expect(listed.json().states).toEqual([released.json()])
  })

  it('Given a plain unpin, should leave no release behind', async () => {
    await inject('PUT', '/essays/fixture-a/pin')
    const released = await inject('DELETE', '/essays/fixture-a/pin')

    expect(released.json().releasedAt).toBeNull()
    expect((await inject('GET', '/essays/state')).json()).toEqual({ states: [] })
  })

  it('Given any other value for withhold, should refuse it', async () => {
    const response = await inject('DELETE', '/essays/fixture-a/pin?withhold=forever')

    expect(response.statusCode).toBe(StatusCodes.BAD_REQUEST)
  })

  it('Given a released keep that is kept again, should clear the release', async () => {
    await inject('PUT', '/essays/fixture-a/pin')
    await inject('DELETE', '/essays/fixture-a/pin?withhold=week')
    const kept = await inject('PUT', '/essays/fixture-a/pin')

    expect(kept.json().releasedAt).toBeNull()
    expect(kept.json().pinnedAt).toEqual(expect.any(String))
  })

  it('Given a withheld unpin of an essay that was not kept, should not invent a release', async () => {
    await inject('PUT', '/essays/fixture-a/dismiss')
    const unpin = await inject('DELETE', '/essays/fixture-a/pin?withhold=week')

    expect(unpin.json().releasedAt).toBeNull()
  })

  it('Given a repeated withheld unpin, should keep the first release moment', async () => {
    await inject('PUT', '/essays/fixture-a/pin')
    const first = await inject('DELETE', '/essays/fixture-a/pin?withhold=week')
    const second = await inject('DELETE', '/essays/fixture-a/pin?withhold=week')

    expect(second.json().releasedAt).toBe(first.json().releasedAt)
  })
})

describe('[essaysRouter] empty records and old releases', () => {
  const DAY = 24 * 60 * 60 * 1000

  beforeEach(() => {
    spies.verifyAccessToken.mockReset().mockResolvedValue({ userId: 'user-1', tokenVersion: 1 })
    spies.userGetUnique.mockReset().mockResolvedValue({ tokenVersion: 1 })
    spies.sessionUpdateMany.mockReset().mockResolvedValue({ count: 0 })
    spies.rows.clear()
    spies.catalog.byLocale = { en: [FIXTURE_A, FIXTURE_B], es: [], 'pt-br': [] }
    spies.catalog.knownIds = new Set(['fixture-a', 'fixture-b'])
  })

  const seedRow = (essayId: string, moments: Partial<Row>) =>
    rows().set(`user-1:${essayId}`, {
      userId: 'user-1',
      essayId,
      pinnedAt: null,
      dismissedAt: null,
      releasedAt: null,
      ...moments,
    })

  it('Given a keep released, should delete the row rather than keep an empty record', async () => {
    await inject('PUT', '/essays/fixture-a/pin')
    await inject('DELETE', '/essays/fixture-a/pin')

    expect(spies.rows.size).toBe(0)
  })

  it('Given a dismissal undone, should delete the row', async () => {
    await inject('PUT', '/essays/fixture-a/dismiss')
    await inject('DELETE', '/essays/fixture-a/dismiss')

    expect(spies.rows.size).toBe(0)
  })

  it('Given a release that must be remembered, should keep the row', async () => {
    await inject('PUT', '/essays/fixture-a/pin')
    await inject('DELETE', '/essays/fixture-a/pin?withhold=week')

    expect(spies.rows.size).toBe(1)
  })

  it('Given a dismissal undone on a row that still holds a release, should keep the row', async () => {
    seedRow('fixture-a', { dismissedAt: new Date(), releasedAt: new Date() })
    await inject('DELETE', '/essays/fixture-a/dismiss')

    expect(spies.rows.size).toBe(1)
  })

  it('Given a release older than eight days, should clear it when the states are read and drop the empty row', async () => {
    seedRow('fixture-a', { releasedAt: new Date(Date.now() - 9 * DAY) })

    const listed = await inject('GET', '/essays/state')

    expect(listed.json()).toEqual({ states: [] })
    expect(spies.rows.size).toBe(0)
  })

  it('Given a release from this week, should still be listed and kept', async () => {
    seedRow('fixture-a', { releasedAt: new Date(Date.now() - 7 * DAY) })

    const listed = await inject('GET', '/essays/state')

    expect(listed.json().states).toHaveLength(1)
    expect(spies.rows.size).toBe(1)
  })

  it('Given an old release on a row that is still kept, should clear only the release', async () => {
    seedRow('fixture-a', { pinnedAt: new Date(), releasedAt: new Date(Date.now() - 9 * DAY) })

    const listed = await inject('GET', '/essays/state')

    expect(listed.json().states).toEqual([
      expect.objectContaining({ essayId: 'fixture-a', releasedAt: null }),
    ])
  })

  it('Given another reader’s old release, should leave it alone', async () => {
    rows().set('user-2:fixture-a', {
      userId: 'user-2',
      essayId: 'fixture-a',
      pinnedAt: null,
      dismissedAt: null,
      releasedAt: new Date(Date.now() - 9 * DAY),
    })

    await inject('GET', '/essays/state')

    expect(spies.rows.size).toBe(1)
  })

  it('Given a row left empty by an earlier version, should delete it on read', async () => {
    seedRow('fixture-b', {})

    await inject('GET', '/essays/state')

    expect(spies.rows.size).toBe(0)
  })
})
