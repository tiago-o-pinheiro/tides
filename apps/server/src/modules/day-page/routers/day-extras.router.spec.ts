import Fastify from 'fastify'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { registerErrorHandler } from '../../../server/api-error-handler/api-error-handler'

const getExtras = vi.hoisted(() => vi.fn())
const setRemoved = vi.hoisted(() => vi.fn())
const getPage = vi.hoisted(() => vi.fn())

vi.mock('../../../services/auth/auth.middleware', () => ({
  authMiddleware: async (request: { user: { id: string } }) => {
    request.user = { id: 'user-1' }
  },
}))
vi.mock('../use-cases/get-day-extras.use-case', () => ({ GetDayExtrasUseCase: class { execute = getExtras } }))
vi.mock('../use-cases/set-entry-label-removed.use-case', () => ({ SetEntryLabelRemovedUseCase: class { execute = setRemoved } }))
vi.mock('../use-cases/get-label-page.use-case', () => ({ GetLabelPageUseCase: class { execute = getPage } }))

const { dayPageRouter } = await import('./day-page.router')
const { labelsRouter } = await import('./labels.router')

const build = async () => {
  const app = Fastify()
  registerErrorHandler(app)
  await app.register(dayPageRouter, { prefix: '/mood-entries' })
  await app.register(labelsRouter, { prefix: '/labels' })
  await app.ready()
  return app
}

const EXTRAS = { labels: [], thread: null, replies: [], canReply: false, support: false }
const PAGE = { label: { labelId: 'l1', kind: 'person', key: 'ana', display: 'Ana' }, rows: [], nextCursor: null }

describe('[day extras routes]', () => {
  beforeEach(() => {
    getExtras.mockReset()
    setRemoved.mockReset()
    getPage.mockReset()
  })

  it('Given GET /mood-entries/:id/day, should answer the extras for the authed user', async () => {
    getExtras.mockResolvedValue(EXTRAS)
    const response = await (await build()).inject({ method: 'GET', url: '/mood-entries/e1/day' })

    expect(response.statusCode).toBe(200)
    expect(response.json()).toEqual(EXTRAS)
    expect(getExtras).toHaveBeenCalledWith('user-1', 'e1')
  })

  it('Given PUT labels/:labelId, should pass the removed flag and answer the labels', async () => {
    setRemoved.mockResolvedValue([])
    const response = await (await build()).inject({
      method: 'PUT',
      url: '/mood-entries/e1/labels/l1',
      payload: { removed: true },
    })

    expect(response.statusCode).toBe(200)
    expect(setRemoved).toHaveBeenCalledWith('user-1', 'e1', 'l1', true)
  })

  it('Given a body without removed, should answer 400', async () => {
    const response = await (await build()).inject({ method: 'PUT', url: '/mood-entries/e1/labels/l1', payload: {} })

    expect(response.statusCode).toBe(400)
  })

  it('Given GET /labels/:labelId/entries, should pass cursor and limit', async () => {
    getPage.mockResolvedValue(PAGE)
    const response = await (await build()).inject({ method: 'GET', url: '/labels/l1/entries?cursor=abc&limit=30' })

    expect(response.statusCode).toBe(200)
    expect(getPage).toHaveBeenCalledWith('user-1', 'l1', { cursor: 'abc', limit: 30 })
  })

  it('Given a limit above 30, should answer 400', async () => {
    const response = await (await build()).inject({ method: 'GET', url: '/labels/l1/entries?limit=31' })

    expect(response.statusCode).toBe(400)
  })
})
