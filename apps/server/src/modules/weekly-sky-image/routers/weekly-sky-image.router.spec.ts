import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Fastify from 'fastify'
import { StatusCodes } from 'http-status-codes'

const spies = vi.hoisted(() => ({
  verifyAccessToken: vi.fn(),
  userGetUnique: vi.fn(),
  getImage: vi.fn(),
  getStatus: vi.fn(),
}))

vi.mock('../../../services/auth/jwt', () => ({ verifyAccessToken: spies.verifyAccessToken }))
vi.mock('../../auth/repositories/user.repository', () => ({
  UserInclude: {},
  UserRepository: class {
    getUnique = spies.userGetUnique
  },
}))
vi.mock('../repositories/weekly-sky-image.repository', () => ({
  WeeklySkyImageRepository: class {
    getImage = spies.getImage
    getStatus = spies.getStatus
  },
}))

import { clearWeeklySkyImageMemoryCache } from '../use-cases/get-weekly-sky-image.use-case'
import { weeklySkyImageRouter } from './weekly-sky-image.router'
import { registerErrorHandler } from '../../../server/api-error-handler/api-error-handler'

const NOW = new Date('2026-11-05T12:00:00Z')
const MONDAY = '2026-11-02'
const OTHER_MONDAYS = ['2026-10-26', '2026-10-19', '2026-10-12']
const BYTES = Buffer.from('webp-bytes')
const ETAG = `"${MONDAY}-abcd1234"`

const readyRow = { status: 'ready', image: BYTES, contentType: 'image/webp', sha8: 'abcd1234' }

const inject = async (url: string, headers: Record<string, string> = {}) => {
  const app = Fastify({ logger: false })
  registerErrorHandler(app)
  await app.register(weeklySkyImageRouter, { prefix: '/sky-images' })
  await app.ready()
  const response = await app.inject({ method: 'GET', url, headers })
  await app.close()
  return response
}

describe('[weeklySkyImageRouter]', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(NOW)
    clearWeeklySkyImageMemoryCache()
    spies.verifyAccessToken.mockReset().mockResolvedValue({ userId: 'user-1', tokenVersion: 1 })
    spies.userGetUnique.mockReset().mockResolvedValue({ email: 'admin@tides.test', tokenVersion: 1 })
    spies.getImage.mockReset().mockResolvedValue(readyRow)
    spies.getStatus.mockReset().mockResolvedValue({ status: 'ready', sha8: 'abcd1234' })
    process.env.ADMIN_EMAILS = 'admin@tides.test'
    process.env.WEEKLY_SKY_IMAGE = 'all'
  })

  afterEach(() => {
    vi.useRealTimers()
    delete process.env.WEEKLY_SKY_IMAGE
    delete process.env.ADMIN_EMAILS
  })

  it('Given a ready week and mode all, should answer 200 webp with the immutable cache header and an ETag', async () => {
    const response = await inject(`/sky-images/${MONDAY}`)

    expect(response.statusCode).toBe(StatusCodes.OK)
    expect(response.headers['content-type']).toBe('image/webp')
    expect(response.headers['cache-control']).toBe('public, max-age=31536000, immutable')
    expect(response.headers.etag).toBe(ETAG)
    expect(response.headers['content-length']).toBe(String(BYTES.length))
    expect(response.rawPayload.equals(BYTES)).toBe(true)
  })

  it('Given a matching If-None-Match, should answer 304 with the ETag and no body', async () => {
    const response = await inject(`/sky-images/${MONDAY}`, { 'if-none-match': ETAG })

    expect(response.statusCode).toBe(StatusCodes.NOT_MODIFIED)
    expect(response.headers.etag).toBe(ETAG)
    expect(response.body).toBe('')
  })

  it('Given a stale If-None-Match, should answer 200', async () => {
    const response = await inject(`/sky-images/${MONDAY}`, { 'if-none-match': '"old"' })

    expect(response.statusCode).toBe(StatusCodes.OK)
  })

  it.each([
    ['a non-Monday', '2026-11-03'],
    ['a malformed key', '2026-11-2'],
    ['text', 'banana'],
    ['an impossible date', '2026-02-30'],
    ['a week older than 60 days', '2026-08-31'],
    ['a week further than 4 days ahead', '2026-11-16'],
  ])('Given %s, should answer 404 with the absence cache header without reading the repository', async (_label, weekKey) => {
    const response = await inject(`/sky-images/${weekKey}`)

    expect(response.statusCode).toBe(StatusCodes.NOT_FOUND)
    expect(response.headers['cache-control']).toBe('public, max-age=300')
    expect(response.body).toBe('')
    expect(spies.getImage).not.toHaveBeenCalled()
  })

  it('Given the next Monday inside the 4 day window, should serve it', async () => {
    const response = await inject('/sky-images/2026-11-09')

    expect(response.statusCode).toBe(StatusCodes.OK)
  })

  it.each(['failed', 'generating', 'withdrawn'])(
    'Given a %s row, should answer 404 with the absence cache header',
    async (status) => {
      spies.getImage.mockResolvedValue({ ...readyRow, status })

      const response = await inject(`/sky-images/${MONDAY}`)

      expect(response.statusCode).toBe(StatusCodes.NOT_FOUND)
      expect(response.headers['cache-control']).toBe('public, max-age=300')
    },
  )

  it('Given no row, should answer 404 and read it again on the next request', async () => {
    spies.getImage.mockResolvedValue(null)

    await inject(`/sky-images/${MONDAY}`)
    const response = await inject(`/sky-images/${MONDAY}`)

    expect(response.statusCode).toBe(StatusCodes.NOT_FOUND)
    expect(spies.getImage).toHaveBeenCalledTimes(2)
  })

  it('Given mode off, should answer 404 without reading the repository', async () => {
    process.env.WEEKLY_SKY_IMAGE = 'off'

    const response = await inject(`/sky-images/${MONDAY}`)

    expect(response.statusCode).toBe(StatusCodes.NOT_FOUND)
    expect(spies.getImage).not.toHaveBeenCalled()
  })

  it('Given the flag unset or unknown, should answer 404', async () => {
    delete process.env.WEEKLY_SKY_IMAGE
    expect((await inject(`/sky-images/${MONDAY}`)).statusCode).toBe(StatusCodes.NOT_FOUND)

    process.env.WEEKLY_SKY_IMAGE = 'sometimes'
    expect((await inject(`/sky-images/${MONDAY}`)).statusCode).toBe(StatusCodes.NOT_FOUND)
  })

  it('Given mode admins and an admin access token, should serve privately without storing', async () => {
    process.env.WEEKLY_SKY_IMAGE = 'admins'

    const response = await inject(`/sky-images/${MONDAY}`, { authorization: 'Bearer good-token' })

    expect(response.statusCode).toBe(StatusCodes.OK)
    expect(response.headers['cache-control']).toBe('private, no-store')
    expect(response.headers.etag).toBe(ETAG)
  })

  it('Given mode admins and a non-admin access token, should answer 404', async () => {
    process.env.WEEKLY_SKY_IMAGE = 'admins'
    spies.userGetUnique.mockResolvedValue({ email: 'someone@else.test', tokenVersion: 1 })

    const response = await inject(`/sky-images/${MONDAY}`, { authorization: 'Bearer good-token' })

    expect(response.statusCode).toBe(StatusCodes.NOT_FOUND)
    expect(spies.getImage).not.toHaveBeenCalled()
  })

  it('Given mode admins and no token, should answer 404', async () => {
    process.env.WEEKLY_SKY_IMAGE = 'admins'

    const response = await inject(`/sky-images/${MONDAY}`)

    expect(response.statusCode).toBe(StatusCodes.NOT_FOUND)
    expect(spies.verifyAccessToken).not.toHaveBeenCalled()
  })

  it('Given mode admins and an invalid token, should answer 404', async () => {
    process.env.WEEKLY_SKY_IMAGE = 'admins'
    spies.verifyAccessToken.mockRejectedValue(new Error('bad signature'))

    const response = await inject(`/sky-images/${MONDAY}`, { authorization: 'Bearer forged' })

    expect(response.statusCode).toBe(StatusCodes.NOT_FOUND)
  })

  it('Given mode admins and a revoked token version, should answer 404', async () => {
    process.env.WEEKLY_SKY_IMAGE = 'admins'
    spies.userGetUnique.mockResolvedValue({ email: 'admin@tides.test', tokenVersion: 2 })

    const response = await inject(`/sky-images/${MONDAY}`, { authorization: 'Bearer old-token' })

    expect(response.statusCode).toBe(StatusCodes.NOT_FOUND)
  })

  it('Given a week already served, should answer the next request from memory', async () => {
    await inject(`/sky-images/${MONDAY}`)
    const response = await inject(`/sky-images/${MONDAY}`)

    expect(response.statusCode).toBe(StatusCodes.OK)
    expect(spies.getImage).toHaveBeenCalledTimes(1)
    expect(spies.getStatus).toHaveBeenCalledTimes(1)
  })

  it('Given a served week later withdrawn, should answer 404 instead of serving from memory', async () => {
    await inject(`/sky-images/${MONDAY}`)
    spies.getStatus.mockResolvedValue({ status: 'withdrawn', sha8: 'abcd1234' })
    spies.getImage.mockResolvedValue({ ...readyRow, status: 'withdrawn' })

    const withdrawn = await inject(`/sky-images/${MONDAY}`)
    const again = await inject(`/sky-images/${MONDAY}`)

    expect(withdrawn.statusCode).toBe(StatusCodes.NOT_FOUND)
    expect(again.statusCode).toBe(StatusCodes.NOT_FOUND)
  })

  it('Given a served week whose image was replaced, should serve the new bytes and etag', async () => {
    await inject(`/sky-images/${MONDAY}`)
    spies.getStatus.mockResolvedValue({ status: 'ready', sha8: 'ffff0000' })
    spies.getImage.mockResolvedValue({ ...readyRow, sha8: 'ffff0000' })

    const response = await inject(`/sky-images/${MONDAY}`)

    expect(response.statusCode).toBe(StatusCodes.OK)
    expect(response.headers.etag).toBe(`"${MONDAY}-ffff0000"`)
  })

  it('Given four distinct weeks served, should evict the oldest from memory', async () => {
    process.env.WEEKLY_SKY_IMAGE = 'all'
    await inject(`/sky-images/${MONDAY}`)
    for (const week of OTHER_MONDAYS) await inject(`/sky-images/${week}`)
    spies.getImage.mockClear()

    await inject(`/sky-images/${MONDAY}`)
    expect(spies.getImage).toHaveBeenCalledTimes(1)

    spies.getImage.mockClear()
    await inject(`/sky-images/${OTHER_MONDAYS[2]}`)
    expect(spies.getImage).not.toHaveBeenCalled()
  })
})
