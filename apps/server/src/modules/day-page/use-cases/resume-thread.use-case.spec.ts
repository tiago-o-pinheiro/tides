import { beforeEach, describe, expect, it, vi } from 'vitest'

const findActive = vi.fn()
const markResumed = vi.fn()

vi.mock('../repositories/thread-choice.repository', () => ({
  ThreadChoiceRepository: class {
    findActive = findActive
    markResumed = markResumed
  },
}))

const { ResumeThreadUseCase } = await import('./resume-thread.use-case')

const NOW = new Date('2026-10-27T10:00:00.000Z')

describe('[ResumeThreadUseCase]', () => {
  beforeEach(() => {
    findActive.mockReset()
    markResumed.mockReset().mockResolvedValue({ count: 1 })
  })

  it('Given her active thread, should mark it resumed in the new entry and return its label', async () => {
    findActive.mockResolvedValue({ id: 'thread-1', label: 'the move', chosenAt: new Date('2026-10-20T10:00:00.000Z') })

    const resumed = await new ResumeThreadUseCase().execute('user-1', 'thread-1', 'entry-9', NOW)

    expect(markResumed).toHaveBeenCalledWith('user-1', 'thread-1', 'entry-9', NOW)
    expect(resumed).toEqual({ label: 'the move' })
  })

  it('Given a thread chosen more than the fade window ago, should return null and write nothing', async () => {
    findActive.mockResolvedValue({ id: 'thread-1', label: 'the move', chosenAt: new Date('2026-10-12T09:59:00.000Z') })

    expect(await new ResumeThreadUseCase().execute('user-1', 'thread-1', 'entry-9', NOW)).toBeNull()
    expect(markResumed).not.toHaveBeenCalled()
  })

  it('Given a thread chosen exactly at the fade edge, should still resume it', async () => {
    findActive.mockResolvedValue({ id: 'thread-1', label: 'the move', chosenAt: new Date('2026-10-13T10:00:00.000Z') })

    expect(await new ResumeThreadUseCase().execute('user-1', 'thread-1', 'entry-9', NOW)).toEqual({ label: 'the move' })
  })

  it('Given a foreign or inactive thread, should return null and write nothing', async () => {
    findActive.mockResolvedValue(null)

    expect(await new ResumeThreadUseCase().execute('user-1', 'thread-9', 'entry-9', NOW)).toBeNull()
    expect(markResumed).not.toHaveBeenCalled()
  })

  it('Given the slot is taken between read and write, should return null', async () => {
    findActive.mockResolvedValue({ id: 'thread-1', label: 'the move', chosenAt: new Date('2026-10-20T10:00:00.000Z') })
    markResumed.mockResolvedValue({ count: 0 })

    expect(await new ResumeThreadUseCase().execute('user-1', 'thread-1', 'entry-9', NOW)).toBeNull()
  })
})
