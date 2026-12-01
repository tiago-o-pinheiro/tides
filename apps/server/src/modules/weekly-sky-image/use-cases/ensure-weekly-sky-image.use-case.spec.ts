import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import type { FastifyBaseLogger } from 'fastify'
import { ensureWeeklySkyImage } from './ensure-weekly-sky-image.use-case'

type FakeRow = { status: string; attempts: number; nextAttemptAt: Date | null }

const mocks = vi.hoisted(() => ({
  rows: new Map<string, { status: string; attempts: number; nextAttemptAt: Date | null }>(),
  markReady: vi.fn(),
  markFailed: vi.fn(),
  generate: vi.fn(),
  screen: vi.fn(),
  loadReferences: vi.fn(),
  claimAttempts: { value: 1 },
}))

vi.mock('../repositories/weekly-sky-image.repository', () => ({
  WEEKLY_SKY_IMAGE_MAX_ATTEMPTS: 4,
  WeeklySkyImageRepository: class {
    claim = async (weekKey: string) => {
      const current = mocks.rows.get(weekKey)
      if (current !== undefined) return { claimed: false }
      mocks.rows.set(weekKey, {
        status: 'generating',
        attempts: mocks.claimAttempts.value,
        nextAttemptAt: null,
      })
      return { claimed: true, attempts: mocks.claimAttempts.value }
    }
    markReady = mocks.markReady
    markFailed = mocks.markFailed
  },
}))

vi.mock('../../../services/weekly-sky-image/openai-image-client', () => ({
  generateWeeklySkyImage: mocks.generate,
}))

vi.mock('../../../services/weekly-sky-image/screen-weekly-sky-image', () => ({
  screenWeeklySkyImage: mocks.screen,
}))

vi.mock('../../../services/weekly-sky-image/sky-style-references', () => ({
  loadSkyStyleReferences: mocks.loadReferences,
}))

const WEEK = '2026-11-09'
const NOW = new Date('2026-11-06T12:00:00Z')
const BYTES = Buffer.from('webp-bytes')

const log = (): FastifyBaseLogger =>
  ({ info: vi.fn(), warn: vi.fn(), error: vi.fn() }) as unknown as FastifyBaseLogger

const seedRow = (row: FakeRow) => mocks.rows.set(WEEK, row)

describe('[ensureWeeklySkyImage]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.rows.clear()
    mocks.claimAttempts.value = 1
    vi.stubEnv('WEEKLY_SKY_IMAGE', 'admins')
    mocks.loadReferences.mockResolvedValue([Buffer.from('ref')])
    mocks.generate.mockResolvedValue({ bytes: BYTES, model: 'gpt-image-2' })
    mocks.screen.mockResolvedValue('clean')
    mocks.markReady.mockResolvedValue(true)
    mocks.markFailed.mockResolvedValue(true)
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('Given a week with no row, should make one provider call and mark the row ready', async () => {
    await expect(ensureWeeklySkyImage(WEEK, NOW, log())).resolves.toBe('ready')

    expect(mocks.generate).toHaveBeenCalledTimes(1)
    expect(mocks.generate.mock.calls[0]?.[0].references).toHaveLength(1)
    expect(mocks.markReady).toHaveBeenCalledWith(
      WEEK,
      BYTES,
      expect.objectContaining({
        model: 'gpt-image-2',
        width: 1536,
        height: 1024,
        sha8: expect.stringMatching(/^[0-9a-f]{8}$/),
      }),
    )
  })

  it('Given two concurrent calls for one week, should make one provider call', async () => {
    const results = await Promise.all([
      ensureWeeklySkyImage(WEEK, NOW, log()),
      ensureWeeklySkyImage(WEEK, NOW, log()),
    ])

    expect(results.sort()).toEqual(['ready', 'skipped'])
    expect(mocks.generate).toHaveBeenCalledTimes(1)
  })

  it('Given a ready row, should never call the provider or overwrite it', async () => {
    seedRow({ status: 'ready', attempts: 1, nextAttemptAt: null })

    await expect(ensureWeeklySkyImage(WEEK, NOW, log())).resolves.toBe('skipped')

    expect(mocks.generate).not.toHaveBeenCalled()
    expect(mocks.markReady).not.toHaveBeenCalled()
  })

  it('Given the flag off, should make no calls at all', async () => {
    vi.stubEnv('WEEKLY_SKY_IMAGE', 'off')

    await expect(ensureWeeklySkyImage(WEEK, NOW, log())).resolves.toBe('skipped')

    expect(mocks.generate).not.toHaveBeenCalled()
    expect(mocks.screen).not.toHaveBeenCalled()
    expect(mocks.rows.size).toBe(0)
  })

  it('Given the flag unset, should make no calls at all', async () => {
    vi.stubEnv('WEEKLY_SKY_IMAGE', '')

    await expect(ensureWeeklySkyImage(WEEK, NOW, log())).resolves.toBe('skipped')

    expect(mocks.generate).not.toHaveBeenCalled()
  })

  it('Given the provider returns nothing, should end failed with a 30 minute backoff', async () => {
    mocks.generate.mockResolvedValue(null)

    await expect(ensureWeeklySkyImage(WEEK, NOW, log())).resolves.toBe('failed')

    expect(mocks.markReady).not.toHaveBeenCalled()
    expect(mocks.markFailed).toHaveBeenCalledWith(
      WEEK,
      'generation_failed',
      new Date(NOW.getTime() + 30 * 60 * 1000),
    )
  })

  it('Given the screen finds a violation, should end failed and never mark ready', async () => {
    mocks.screen.mockResolvedValue('violation')

    await expect(ensureWeeklySkyImage(WEEK, NOW, log())).resolves.toBe('failed')

    expect(mocks.markReady).not.toHaveBeenCalled()
    expect(mocks.markFailed).toHaveBeenCalledWith(WEEK, 'screen_violation', expect.any(Date))
  })

  it('Given the screen is unavailable, should end failed with a backoff', async () => {
    mocks.screen.mockResolvedValue('unavailable')

    await expect(ensureWeeklySkyImage(WEEK, NOW, log())).resolves.toBe('failed')

    expect(mocks.markFailed).toHaveBeenCalledWith(WEEK, 'screen_unavailable', expect.any(Date))
  })

  it('Given the screen is skipped, should still mark the image ready', async () => {
    mocks.screen.mockResolvedValue('skipped')

    await expect(ensureWeeklySkyImage(WEEK, NOW, log())).resolves.toBe('ready')
  })

  it('Given an unexpected throw, should end failed with the error as the reason', async () => {
    mocks.generate.mockRejectedValue(new Error('socket hang up'))

    await expect(ensureWeeklySkyImage(WEEK, NOW, log())).resolves.toBe('failed')

    expect(mocks.markFailed).toHaveBeenCalledWith(WEEK, 'socket hang up', expect.any(Date))
  })

  it('Given the fourth failed attempt, should log exhausted and set no further retry', async () => {
    mocks.claimAttempts.value = 4
    mocks.generate.mockResolvedValue(null)
    const logger = log()

    await expect(ensureWeeklySkyImage(WEEK, NOW, logger)).resolves.toBe('failed')

    expect(mocks.markFailed).toHaveBeenCalledWith(WEEK, 'generation_failed', null)
    expect(logger.error).toHaveBeenCalledWith(
      expect.objectContaining({ event: 'weekly_sky_image.exhausted' }),
      expect.any(String),
    )
  })

  it('Given the second and third attempts, should back off one hour then two hours', async () => {
    mocks.generate.mockResolvedValue(null)

    mocks.claimAttempts.value = 2
    await ensureWeeklySkyImage(WEEK, NOW, log())
    mocks.rows.clear()
    mocks.claimAttempts.value = 3
    await ensureWeeklySkyImage(WEEK, NOW, log())

    expect(mocks.markFailed).toHaveBeenNthCalledWith(
      1,
      WEEK,
      'generation_failed',
      new Date(NOW.getTime() + 3_600_000),
    )
    expect(mocks.markFailed).toHaveBeenNthCalledWith(
      2,
      WEEK,
      'generation_failed',
      new Date(NOW.getTime() + 7_200_000),
    )
  })

  it('Given the request body, should carry only sky text and no user data', async () => {
    await ensureWeeklySkyImage(WEEK, NOW, log())

    const input = mocks.generate.mock.calls[0]?.[0]
    expect(Object.keys(input).sort()).toEqual(['prompt', 'references', 'signal'])
    expect(input.prompt).toContain('HARD RULES')
  })
})
