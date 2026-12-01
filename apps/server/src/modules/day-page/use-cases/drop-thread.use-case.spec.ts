import { beforeEach, describe, expect, it, vi } from 'vitest'

const getUnique = vi.fn()
const drop = vi.fn()

vi.mock('../repositories/thread-choice.repository', () => ({
  ThreadChoiceRepository: class {
    getUnique = getUnique
    drop = drop
  },
}))

const { DropThreadUseCase } = await import('./drop-thread.use-case')

const NOW = new Date('2026-10-27T10:00:00.000Z')

describe('[DropThreadUseCase]', () => {
  beforeEach(() => {
    getUnique.mockReset()
    drop.mockReset().mockResolvedValue({ count: 1 })
  })

  it("Given another user's thread, should throw NOT_FOUND and drop nothing", async () => {
    getUnique.mockResolvedValue({ id: 'thread-1', userId: 'user-2' })

    await expect(new DropThreadUseCase().execute('user-1', 'thread-1', NOW)).rejects.toMatchObject({
      code: 'NOT_FOUND',
      statusCode: 404,
    })
    expect(drop).not.toHaveBeenCalled()
  })

  it('Given an unknown thread, should throw NOT_FOUND', async () => {
    getUnique.mockResolvedValue(null)

    await expect(new DropThreadUseCase().execute('user-1', 'nope', NOW)).rejects.toMatchObject({ statusCode: 404 })
  })

  it('Given her own thread, should drop it scoped to her', async () => {
    getUnique.mockResolvedValue({ id: 'thread-1', userId: 'user-1' })

    await new DropThreadUseCase().execute('user-1', 'thread-1', NOW)

    expect(drop).toHaveBeenCalledWith('user-1', 'thread-1', NOW)
  })
})
