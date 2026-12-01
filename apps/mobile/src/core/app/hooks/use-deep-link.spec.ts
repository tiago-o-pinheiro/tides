import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  addEventListener: vi.fn(),
  getInitialURL: vi.fn(),
  parse: vi.fn(),
}))

vi.mock('expo-linking', () => ({
  addEventListener: mocks.addEventListener,
  getInitialURL: mocks.getInitialURL,
  parse: mocks.parse,
}))

const flushMicrotasks = async (turns = 4): Promise<void> => {
  for (let i = 0; i < turns; i += 1) {
    await Promise.resolve()
  }
}

const captureUrlHandler = (): ((event: { url: string }) => void) => {
  const call = mocks.addEventListener.mock.calls.at(-1)
  if (!call) throw new Error('url listener was never registered')
  return call[1] as (event: { url: string }) => void
}

describe('[useDeepLink]', () => {
  let renderer: TestRenderer.ReactTestRenderer | null
  let useDeepLink: typeof import('./use-deep-link').useDeepLink

  const Harness = ({ handler }: { handler: (host: string | null) => void }) => {
    useDeepLink(handler)
    return null
  }

  const mount = (onHost: (host: string | null) => void) =>
    TestRenderer.create(createElement(Harness, { handler: onHost }))

  beforeEach(async () => {
    vi.clearAllMocks()
    vi.resetModules()
    mocks.addEventListener.mockImplementation(() => ({ remove: vi.fn() }))
    mocks.getInitialURL.mockResolvedValue(null)
    mocks.parse.mockImplementation((url: string) => ({
      hostname: new URL(url).hostname || null,
      path: null,
      queryParams: null,
      scheme: null,
    }))
    ;({ useDeepLink } = await import('./use-deep-link'))
    renderer = null
  })

  afterEach(() => {
    renderer?.unmount()
    renderer = null
  })

  it('Given a URL launched the app, should resolve the initial URL once and hand its host to the callback', async () => {
    mocks.getInitialURL.mockResolvedValue('tides://today')
    const received: (string | null)[] = []

    await act(async () => {
      renderer = mount((host) => received.push(host))
      await flushMicrotasks()
    })

    expect(mocks.getInitialURL).toHaveBeenCalledTimes(1)
    expect(received).toEqual(['today'])
  })

  it('Given no URL launched the app, should never call the callback for the initial check', async () => {
    const received: (string | null)[] = []

    await act(async () => {
      renderer = mount((host) => received.push(host))
      await flushMicrotasks()
    })

    expect(received).toEqual([])
  })

  it('Given the initial URL was already consumed by an earlier mount, a later mount must not re-check it — a stale cold-start intent must never fire again', async () => {
    mocks.getInitialURL.mockResolvedValue('tides://today')
    const firstReceived: (string | null)[] = []

    await act(async () => {
      renderer = mount((host) => firstReceived.push(host))
      await flushMicrotasks()
    })
    expect(mocks.getInitialURL).toHaveBeenCalledTimes(1)
    expect(firstReceived).toEqual(['today'])

    act(() => {
      renderer!.unmount()
    })
    renderer = null

    const secondReceived: (string | null)[] = []
    await act(async () => {
      renderer = mount((host) => secondReceived.push(host))
      await flushMicrotasks()
    })

    expect(mocks.getInitialURL).toHaveBeenCalledTimes(1)
    expect(secondReceived).toEqual([])
  })

  it('Given a live url event fires while mounted, should hand its host to the callback', async () => {
    const received: (string | null)[] = []

    await act(async () => {
      renderer = mount((host) => received.push(host))
      await flushMicrotasks()
    })

    const handleUrl = captureUrlHandler()
    act(() => {
      handleUrl({ url: 'tides://today' })
    })

    expect(received).toEqual(['today'])
  })

  it('Given a live url event with an unrelated host, should still forward the parsed host — filtering is the caller\'s job', async () => {
    const received: (string | null)[] = []

    await act(async () => {
      renderer = mount((host) => received.push(host))
      await flushMicrotasks()
    })

    const handleUrl = captureUrlHandler()
    act(() => {
      handleUrl({ url: 'tides://something-else' })
    })

    expect(received).toEqual(['something-else'])
  })

  it('Given the URL cannot be parsed, should hand null to the callback rather than throwing', async () => {
    mocks.parse.mockImplementation(() => {
      throw new Error('invalid url')
    })
    const received: (string | null)[] = []

    await act(async () => {
      renderer = mount((host) => received.push(host))
      await flushMicrotasks()
    })

    const handleUrl = captureUrlHandler()
    act(() => {
      handleUrl({ url: 'not-a-real-url' })
    })

    expect(received).toEqual([null])
  })

  it('Given the handler is replaced on a later render, should call the latest handler rather than the one captured at mount', async () => {
    const first = vi.fn()
    const second = vi.fn()

    await act(async () => {
      renderer = mount(first)
      await flushMicrotasks()
    })

    act(() => {
      renderer!.update(createElement(Harness, { handler: second }))
    })

    const handleUrl = captureUrlHandler()
    act(() => {
      handleUrl({ url: 'tides://today' })
    })

    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledWith('today')
  })

  it('Given the component unmounts, should remove the url listener subscription', async () => {
    const remove = vi.fn()
    mocks.addEventListener.mockImplementation(() => ({ remove }))

    await act(async () => {
      renderer = mount(() => {})
      await flushMicrotasks()
    })

    act(() => {
      renderer!.unmount()
    })
    renderer = null

    expect(remove).toHaveBeenCalledTimes(1)
  })
})
