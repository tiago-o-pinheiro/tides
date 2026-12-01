import Fastify from 'fastify'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Models } from '@tides/models'
import '../../../core/typebox/register-formats'
import { DomainError } from '../../../core/errors/domain-error'
import { registerErrorHandler } from '../../../server/api-error-handler/api-error-handler'

const getView = vi.hoisted(() => vi.fn())
const postClaim = vi.hoisted(() => vi.fn())
const erase = vi.hoisted(() => vi.fn())

vi.mock('../../../services/auth/auth.middleware', () => ({
  authMiddleware: async (request: { user?: { id: string } }) => {
    request.user = { id: 'user-1' }
  },
}))

vi.mock('../use-cases/get-awareness-view.use-case', () => ({
  GetAwarenessViewUseCase: class {
    execute = getView
  },
}))

vi.mock('../use-cases/post-awareness-claim.use-case', () => ({
  PostAwarenessClaimUseCase: class {
    execute = postClaim
  },
}))

vi.mock('../use-cases/erase-awareness.use-case', () => ({
  EraseAwarenessUseCase: class {
    execute = erase
  },
}))

const { awarenessRouter } = await import('./awareness.router')

const VIEW: Models.AwarenessView = {
  impressions: [
    {
      key: 'shift:mood.weight:higher',
      sentence: { template: 'shift.heavier' },
      evidence: { count: 9, since: '2026-10-04' },
      state: 'unverified',
      group: 'shifting',
    },
    {
      key: 'label-shift:mood.word:3:more',
      sentence: { template: 'word-shift.more', wordSlot: 3 },
      evidence: { count: 5, since: '2026-10-09' },
      state: 'confirmed',
      group: 'shifting',
    },
  ],
  setAside: [],
  echoes: { key: 'shift:mood.weight:higher' },
  enabled: true,
  consent: 'granted',
  offerable: true,
}

const app = async () => {
  const instance = Fastify()
  registerErrorHandler(instance)
  await instance.register(awarenessRouter, { prefix: '/awareness' })
  return instance
}

beforeEach(() => {
  getView.mockReset().mockResolvedValue(VIEW)
  postClaim.mockReset().mockResolvedValue(VIEW)
  erase.mockReset().mockResolvedValue({ impressions: [], setAside: [], echoes: null, enabled: true, consent: 'granted', offerable: true })
})

describe('[awarenessRouter]', () => {
  it('Given a local day, should hand the user and the day to the view use case and return the view as is', async () => {
    const server = await app()
    const response = await server.inject({ method: 'GET', url: '/awareness?localDay=2026-10-18' })

    expect(response.statusCode).toBe(200)
    expect(response.json()).toEqual(VIEW)
    expect(getView).toHaveBeenCalledWith('user-1', '2026-10-18', expect.anything())
  })

  it.each(['', '?localDay=', '?localDay=18-10-2026', '?localDay=tomorrow'])('Given the query %j, should answer 400 without reaching the use case', async (query) => {
    const server = await app()
    const response = await server.inject({ method: 'GET', url: `/awareness${query}` })

    expect(response.statusCode).toBe(400)
    expect(getView).not.toHaveBeenCalled()
  })

  it('Given a claim, should pass the body and the local day to the claim use case', async () => {
    const server = await app()
    const response = await server.inject({
      method: 'POST',
      url: '/awareness/claims?localDay=2026-10-18',
      payload: { key: 'shift:mood.weight:higher', verdict: 'confirm' },
    })

    expect(response.statusCode).toBe(200)
    expect(postClaim).toHaveBeenCalledWith('user-1', { key: 'shift:mood.weight:higher', verdict: 'confirm' }, '2026-10-18')
  })

  it.each([
    { key: 'a', verdict: 'maybe' },
    { key: 'a', verdict: 1 },
    { key: '', verdict: 'confirm' },
    { key: 'k'.repeat(201), verdict: 'confirm' },
    { verdict: 'confirm' },
    { key: 'a' },
  ])('Given the body %j, should answer 400', async (payload) => {
    const server = await app()
    const response = await server.inject({ method: 'POST', url: '/awareness/claims?localDay=2026-10-18', payload })

    expect(response.statusCode).toBe(400)
    expect(postClaim).not.toHaveBeenCalled()
  })

  it('Given a claim without a local day, should answer 400', async () => {
    const server = await app()
    const response = await server.inject({ method: 'POST', url: '/awareness/claims', payload: { key: 'a', verdict: 'undo' } })

    expect(response.statusCode).toBe(400)
  })

  it('Given the use case throws a 404 domain error, should surface it as 404', async () => {
    postClaim.mockRejectedValue(new DomainError({ code: 'NOT_FOUND', message: 'No such impression.', statusCode: 404 }))
    const server = await app()
    const response = await server.inject({
      method: 'POST',
      url: '/awareness/claims?localDay=2026-10-18',
      payload: { key: 'nope', verdict: 'confirm' },
    })

    expect(response.statusCode).toBe(404)
  })

  it('Given a view that carries an unknown sentence template, should refuse to serialise it rather than leak it', async () => {
    getView.mockResolvedValue({ ...VIEW, impressions: [{ ...VIEW.impressions[0], sentence: { template: 'free.text', text: 'a word they wrote' } }] })
    const server = await app()
    const response = await server.inject({ method: 'GET', url: '/awareness?localDay=2026-10-18' })

    expect(response.body).not.toContain('a word they wrote')
  })

  it('Given a DELETE, should erase for the authenticated user and return the empty view without a local day', async () => {
    const server = await app()
    const response = await server.inject({ method: 'DELETE', url: '/awareness' })

    expect(response.statusCode).toBe(200)
    expect(response.json()).toEqual({
      impressions: [],
      setAside: [],
      echoes: null,
      enabled: true,
      consent: 'granted',
      offerable: true,
    })
    expect(erase).toHaveBeenCalledWith('user-1')
  })
})
