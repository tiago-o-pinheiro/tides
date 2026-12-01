import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { useSharePhase } from './use-share-phase'
import { useShareCapture } from './use-share-capture'

;(globalThis as { __DEV__?: boolean }).__DEV__ = false

const mocks = vi.hoisted(() => ({
  cacheDirectory: 'file:///cache/',
  readDirectoryAsync: vi.fn(async () => [] as string[]),
  deleteAsync: vi.fn(async (_uri: string, _options?: Record<string, unknown>) => {}),
  moveAsync: vi.fn(async (_args: { from: string; to: string }) => {}),
  isAvailableAsync: vi.fn(async () => true),
  shareAsync: vi.fn(async (_uri: string, _options?: Record<string, unknown>) => {}),
}))

vi.mock('expo-file-system/legacy', () => ({
  cacheDirectory: mocks.cacheDirectory,
  readDirectoryAsync: mocks.readDirectoryAsync,
  deleteAsync: mocks.deleteAsync,
  moveAsync: mocks.moveAsync,
}))

vi.mock('expo-sharing', () => ({
  isAvailableAsync: mocks.isAvailableAsync,
  shareAsync: mocks.shareAsync,
}))

const deferred = <T,>() => {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((res) => {
    resolve = res
  })
  return { promise, resolve }
}

type CanvasHandle = { capture: () => Promise<string> }

type Latest = {
  phase: string
  handleShare: () => Promise<void>
  handleSettleChange: (settled: boolean) => void
  canvasRef: { current: CanvasHandle | null }
}

let latest: Latest | null = null

const Host = () => {
  const { phase, setPhase } = useSharePhase()
  const { canvasRef, handleSettleChange, handleShare } = useShareCapture({
    phase,
    setPhase,
    fontsReady: true,
  })
  latest = { phase, handleShare, handleSettleChange, canvasRef }
  return null
}

const SHARE_URI = 'file:///cache/tides-week.png'

describe('[useShareCapture x share-file] cross-flow delete race', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.readDirectoryAsync.mockResolvedValue([])
    mocks.isAvailableAsync.mockResolvedValue(true)
    latest = null
  })

  it('Given a second share starts while the first ones share sheet is still open and then fails, should not delete the first flows file while its share is still in flight', async () => {
    const firstCapture = deferred<string>()
    const secondCapture = deferred<string>()
    const captures = [firstCapture, secondCapture]
    let captureCallIndex = 0

    act(() => {
      TestRenderer.create(createElement(Host))
    })
    act(() => {
      latest?.handleSettleChange(true)
    })
    latest!.canvasRef.current = {
      capture: () => captures[captureCallIndex++]!.promise,
    }

    const firstShare = deferred<void>()
    const firstShareReached = deferred<void>()
    mocks.shareAsync.mockImplementationOnce(() => {
      firstShareReached.resolve()
      return firstShare.promise
    })

    let firstFlow: Promise<void> | undefined
    act(() => {
      firstFlow = latest?.handleShare()
    })

    await act(async () => {
      firstCapture.resolve('file:///tmp/capture-1.png')
      await firstShareReached.promise
    })

    expect(mocks.moveAsync).toHaveBeenCalledTimes(1)
    expect(mocks.shareAsync).toHaveBeenCalledTimes(1)

    mocks.shareAsync.mockImplementationOnce(() =>
      Promise.reject(new Error('E_SHARING_IN_PROGRESS: Different share sheet is already presented.')),
    )

    let secondFlow: Promise<void> | undefined
    await act(async () => {
      secondFlow = latest?.handleShare()
      secondCapture.resolve('file:///tmp/capture-2.png')
      await secondFlow
    })

    expect(mocks.deleteAsync).not.toHaveBeenCalledWith(SHARE_URI, { idempotent: true })
    expect(mocks.moveAsync).toHaveBeenCalledTimes(1)
    expect(mocks.shareAsync).toHaveBeenCalledTimes(1)

    await act(async () => {
      firstShare.resolve()
      await firstFlow
    })

    expect(mocks.deleteAsync).not.toHaveBeenCalled()
  })
})
