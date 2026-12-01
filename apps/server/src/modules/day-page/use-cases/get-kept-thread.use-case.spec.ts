import { beforeEach, describe, expect, it, vi } from 'vitest'

const findKept = vi.fn()

vi.mock('../repositories/thread-choice.repository', () => ({
  ThreadChoiceRepository: class {
    findKept = findKept
  },
}))

const { GetKeptThreadUseCase } = await import('./get-kept-thread.use-case')

const NOW = new Date('2026-10-27T10:00:00.000Z')

describe('[GetKeptThreadUseCase]', () => {
  beforeEach(() => findKept.mockReset())

  it('Given no kept row, should return null', async () => {
    findKept.mockResolvedValue(null)

    expect(await new GetKeptThreadUseCase().execute('user-1', NOW)).toBeNull()
  })

  it('Given a kept row, should look back exactly 14 days from now at read time', async () => {
    findKept.mockResolvedValue(null)

    await new GetKeptThreadUseCase().execute('user-1', NOW)

    expect(findKept).toHaveBeenCalledWith('user-1', new Date('2026-10-13T10:00:00.000Z'))
  })

  it('Given a kept row, should return the wire shape', async () => {
    const chosenAt = new Date('2026-10-20T10:00:00.000Z')
    findKept.mockResolvedValue({ id: 'thread-1', label: 'the move', moodEntryId: 'entry-1', chosenAt })

    expect(await new GetKeptThreadUseCase().execute('user-1', NOW)).toEqual({
      id: 'thread-1',
      label: 'the move',
      sourceEntryId: 'entry-1',
      chosenAt: chosenAt.toISOString(),
    })
  })
})
