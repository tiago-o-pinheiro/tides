import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  record: vi.fn(async (_decision: 'granted' | 'shown'): Promise<void> => {}),
  introShown: false,
}))

vi.mock('../../../../core/services/auth', () => ({
  authStore: { getState: () => ({ user: { awarenessIntroShown: mocks.introShown } }) },
}))

vi.mock('../lib/record-awareness-intro', () => ({
  recordAwarenessIntro: mocks.record,
}))

import { useAwarenessIntroAnswer } from './use-awareness-intro-answer'

type Api = ReturnType<typeof useAwarenessIntroAnswer>

const renderAnswer = async (onDone: () => void, onGranted?: () => void) => {
  const captured: { current: Api | null } = { current: null }
  const Probe = () => {
    captured.current = useAwarenessIntroAnswer({ onDone, onGranted })
    return null
  }
  await act(async () => {
    TestRenderer.create(createElement(Probe))
  })
  return captured
}

describe('[useAwarenessIntroAnswer]', () => {
  beforeEach(() => {
    mocks.record.mockReset().mockResolvedValue(undefined)
    mocks.introShown = false
  })

  it('Given Turn it on succeeds, should post granted and then close', async () => {
    const onDone = vi.fn()
    const api = await renderAnswer(onDone)

    await act(async () => {
      await api.current!.turnOn()
    })

    expect(mocks.record).toHaveBeenCalledWith('granted')
    expect(onDone).toHaveBeenCalledTimes(1)
    expect(api.current!.failed).toBe(false)
    expect(api.current!.granting).toBe(false)
  })

  it('Given Turn it on fails, should stay open, say so, and post nothing else', async () => {
    mocks.record.mockRejectedValue(new Error('offline'))
    const onDone = vi.fn()
    const api = await renderAnswer(onDone)

    await act(async () => {
      await api.current!.turnOn()
    })

    expect(onDone).not.toHaveBeenCalled()
    expect(api.current!.failed).toBe(true)
    expect(mocks.record).toHaveBeenCalledTimes(1)
  })

  it('Given Skip, should close at once and post shown', async () => {
    const onDone = vi.fn()
    const api = await renderAnswer(onDone)

    await act(async () => {
      api.current!.skip()
    })

    expect(onDone).toHaveBeenCalledTimes(1)
    expect(mocks.record).toHaveBeenCalledWith('shown')
  })

  it('Given Skip while offline, should still close and swallow the failure', async () => {
    mocks.record.mockRejectedValue(new Error('offline'))
    const onDone = vi.fn()
    const api = await renderAnswer(onDone)

    await act(async () => {
      api.current!.skip()
    })

    expect(onDone).toHaveBeenCalledTimes(1)
  })

  it('Given a grant in flight, should post no shown when the sheet is skipped', async () => {
    let release!: () => void
    mocks.record.mockImplementation(
      () => new Promise<void>((resolve) => {
        release = resolve
      }),
    )
    const api = await renderAnswer(vi.fn())

    let pending!: Promise<void>
    await act(async () => {
      pending = api.current!.turnOn()
    })
    await act(async () => {
      api.current!.skip()
    })
    release()
    await act(async () => {
      await pending
    })

    expect(mocks.record).toHaveBeenCalledTimes(1)
    expect(mocks.record).toHaveBeenCalledWith('granted')
  })

  it('Given the grant lands, should tell the caller before closing', async () => {
    const order: string[] = []
    const api = await renderAnswer(() => order.push('done'), () => order.push('granted'))

    await act(async () => {
      await api.current!.turnOn()
    })

    expect(order).toEqual(['granted', 'done'])
  })

  it('Given the grant fails, should not tell the caller it landed', async () => {
    mocks.record.mockRejectedValue(new Error('offline'))
    const onGranted = vi.fn()
    const api = await renderAnswer(vi.fn(), onGranted)

    await act(async () => {
      await api.current!.turnOn()
    })

    expect(onGranted).not.toHaveBeenCalled()
  })

  it('Given an intro already shown once, should close on Skip without posting shown again', async () => {
    mocks.introShown = true
    const onDone = vi.fn()
    const api = await renderAnswer(onDone)

    await act(async () => {
      api.current!.skip()
    })

    expect(onDone).toHaveBeenCalledTimes(1)
    expect(mocks.record).not.toHaveBeenCalled()
  })
})
