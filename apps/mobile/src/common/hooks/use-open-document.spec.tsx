import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  openBrowserAsync: vi.fn(),
  openURL: vi.fn(),
  captureMessage: vi.fn(),
}))

vi.mock('react-native', () => ({
  Linking: { openURL: mocks.openURL },
  Platform: { OS: 'ios' },
}))

vi.mock('expo-web-browser', () => ({ openBrowserAsync: mocks.openBrowserAsync }))

vi.mock('@sentry/react-native', () => ({ captureMessage: mocks.captureMessage }))

const DOCUMENT_URL = 'https://tidesjournal.app/en/terms'

type OpenDocumentResult = {
  failedToOpen: boolean
  openDocument: (url: string) => void
}

const settle = async (): Promise<void> => {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
}

const mountHook = async (): Promise<{ current: OpenDocumentResult }> => {
  vi.resetModules()
  const { useOpenDocument } = await import('./use-open-document')

  const state = { current: null as unknown as OpenDocumentResult }
  const Probe = () => {
    state.current = useOpenDocument()
    return null
  }

  await act(async () => {
    TestRenderer.create(createElement(Probe))
  })

  return state
}

describe('[useOpenDocument]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('Given the in-app browser opens, should never fall back to the system link handler', async () => {
    mocks.openBrowserAsync.mockResolvedValue({ type: 'opened' })
    const hook = await mountHook()

    await act(async () => {
      hook.current.openDocument(DOCUMENT_URL)
    })
    await settle()

    expect(mocks.openBrowserAsync).toHaveBeenCalledWith(DOCUMENT_URL)
    expect(mocks.openURL).not.toHaveBeenCalled()
    expect(mocks.captureMessage).not.toHaveBeenCalled()
    expect(hook.current.failedToOpen).toBe(false)
  })

  it('Given the in-app browser rejects, should open the document with the system link handler', async () => {
    mocks.openBrowserAsync.mockRejectedValue(new Error('browser unavailable'))
    mocks.openURL.mockResolvedValue(true)
    const hook = await mountHook()

    await act(async () => {
      hook.current.openDocument(DOCUMENT_URL)
    })
    await settle()

    expect(mocks.openURL).toHaveBeenCalledWith(DOCUMENT_URL)
    expect(mocks.captureMessage).not.toHaveBeenCalled()
    expect(hook.current.failedToOpen).toBe(false)
  })

  it('Given both paths reject, should surface the failure and report it to Sentry as an error', async () => {
    mocks.openBrowserAsync.mockRejectedValue(new Error('browser unavailable'))
    mocks.openURL.mockRejectedValue(
      new Error(`Unable to open URL: ${DOCUMENT_URL}`),
    )
    const hook = await mountHook()

    await act(async () => {
      hook.current.openDocument(DOCUMENT_URL)
    })
    await settle()

    expect(hook.current.failedToOpen).toBe(true)
    expect(mocks.captureMessage).toHaveBeenCalledTimes(1)
    expect(mocks.captureMessage).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        level: 'error',
        tags: expect.objectContaining({
          operation: 'open-legal-document',
          url: DOCUMENT_URL,
        }),
      }),
    )
  })

  it('Given both paths keep rejecting, should report to Sentry only once', async () => {
    mocks.openBrowserAsync.mockRejectedValue(new Error('browser unavailable'))
    mocks.openURL.mockRejectedValue(
      new Error(`Unable to open URL: ${DOCUMENT_URL}`),
    )
    const hook = await mountHook()

    await act(async () => {
      hook.current.openDocument(DOCUMENT_URL)
    })
    await settle()
    await act(async () => {
      hook.current.openDocument(DOCUMENT_URL)
    })
    await settle()

    expect(mocks.openURL).toHaveBeenCalledTimes(2)
    expect(mocks.captureMessage).toHaveBeenCalledTimes(1)
  })
})
