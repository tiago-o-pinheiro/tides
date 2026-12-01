import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { useSharePhase } from './use-share-phase'
import { useShareCapture } from './use-share-capture'

const mocks = vi.hoisted(() => ({
  prepareShareFile: vi.fn(),
  presentShareSheet: vi.fn(),
}))

vi.mock('../share-file', () => ({
  prepareShareFile: mocks.prepareShareFile,
  presentShareSheet: mocks.presentShareSheet,
}))

type Latest = {
  phase: string
  settled: boolean
  handleShare: () => Promise<void>
  handleSettleChange: (settled: boolean) => void
}

let latest: Latest | null = null

const Host = ({ fontsReady = true }: { fontsReady?: boolean }) => {
  const { phase, setPhase } = useSharePhase()
  const { settled, handleShare, handleSettleChange } = useShareCapture({ phase, setPhase, fontsReady })
  latest = { phase, settled, handleShare, handleSettleChange }
  return null
}

describe('[useShareCapture label state machine]', () => {
  beforeEach(() => {
    mocks.prepareShareFile.mockReset()
    mocks.presentShareSheet.mockReset()
    latest = null
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given a successful capture, should go idle -> preparing -> idle and hand the persisted uri to the share sheet', async () => {
    let resolvePrepare: (value: string | null) => void = () => {}
    mocks.prepareShareFile.mockReturnValue(
      new Promise((resolve) => {
        resolvePrepare = resolve
      }),
    )
    mocks.presentShareSheet.mockResolvedValue(undefined)

    act(() => {
      TestRenderer.create(createElement(Host))
    })
    expect(latest?.phase).toBe('idle')

    act(() => {
      latest?.handleSettleChange(true)
    })

    let call: Promise<void> | undefined
    act(() => {
      call = latest?.handleShare()
    })
    expect(latest?.phase).toBe('preparing')

    await act(async () => {
      resolvePrepare('file://tides-week.png')
      await call
    })

    expect(latest?.phase).toBe('idle')
    expect(mocks.presentShareSheet).toHaveBeenCalledWith('file://tides-week.png')
  })

  it('Given a failed capture, should go idle -> preparing -> failed -> idle after the 3200ms hold, and never open the share sheet', async () => {
    vi.useFakeTimers()
    mocks.prepareShareFile.mockResolvedValue(null)

    act(() => {
      TestRenderer.create(createElement(Host))
    })
    act(() => {
      latest?.handleSettleChange(true)
    })

    await act(async () => {
      await latest?.handleShare()
    })
    expect(latest?.phase).toBe('failed')
    expect(mocks.presentShareSheet).not.toHaveBeenCalled()

    act(() => {
      vi.advanceTimersByTime(3199)
    })
    expect(latest?.phase).toBe('failed')

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(latest?.phase).toBe('idle')
  })

  it('Given the canvas has not settled, should expose settled as false so the control can render disabled', () => {
    act(() => {
      TestRenderer.create(createElement(Host))
    })
    expect(latest?.settled).toBe(false)

    act(() => {
      latest?.handleSettleChange(true)
    })
    expect(latest?.settled).toBe(true)

    act(() => {
      latest?.handleSettleChange(false)
    })
    expect(latest?.settled).toBe(false)
  })

  it('Given the canvas has not yet settled its shrink ladder, should ignore the tap rather than entering preparing', async () => {
    mocks.prepareShareFile.mockResolvedValue('file://tides-week.png')

    act(() => {
      TestRenderer.create(createElement(Host))
    })

    await act(async () => {
      await latest?.handleShare()
    })

    expect(latest?.phase).toBe('idle')
    expect(mocks.prepareShareFile).not.toHaveBeenCalled()
  })

  it('Given fonts have not finished loading, should ignore the tap rather than capturing in the fallback face', async () => {
    mocks.prepareShareFile.mockResolvedValue('file://tides-week.png')

    act(() => {
      TestRenderer.create(createElement(Host, { fontsReady: false }))
    })
    act(() => {
      latest?.handleSettleChange(true)
    })

    await act(async () => {
      await latest?.handleShare()
    })

    expect(mocks.prepareShareFile).not.toHaveBeenCalled()
  })

  it('Given a share already in flight, should ignore a second tap rather than double-firing the capture', async () => {
    let resolvePrepare: (value: string | null) => void = () => {}
    mocks.prepareShareFile.mockReturnValue(
      new Promise((resolve) => {
        resolvePrepare = resolve
      }),
    )

    act(() => {
      TestRenderer.create(createElement(Host))
    })
    act(() => {
      latest?.handleSettleChange(true)
    })

    let firstCall: Promise<void> | undefined
    act(() => {
      firstCall = latest?.handleShare()
    })
    expect(latest?.phase).toBe('preparing')

    await act(async () => {
      await latest?.handleShare()
    })

    expect(mocks.prepareShareFile).toHaveBeenCalledTimes(1)

    await act(async () => {
      resolvePrepare('file://tides-week.png')
      await firstCall
    })
  })
})
