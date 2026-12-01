import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  recordTerms: vi.fn(),
}))

vi.mock('../../services/legal-notice/record-terms', () => ({
  recordTerms: mocks.recordTerms,
}))

import { useTermsDecision } from './use-terms-decision'

type Api = ReturnType<typeof useTermsDecision>

const mount = async (initialVisible = true) => {
  const captured: { current: Api | null } = { current: null }
  const Probe = ({ visible }: { visible: boolean }) => {
    captured.current = useTermsDecision(visible)
    return null
  }
  let renderer!: TestRenderer.ReactTestRenderer
  await act(async () => {
    renderer = TestRenderer.create(createElement(Probe, { visible: initialVisible }))
  })
  const setVisible = async (visible: boolean) => {
    await act(async () => {
      renderer.update(createElement(Probe, { visible }))
    })
  }
  return { captured, setVisible }
}

describe('[useTermsDecision]', () => {
  beforeEach(() => {
    mocks.recordTerms.mockReset()
  })

  it('Given a successful accept, should record accepted and resolve true', async () => {
    mocks.recordTerms.mockResolvedValue({})
    const { captured } = await mount()

    let result: boolean | undefined
    await act(async () => {
      result = await captured.current!.accept()
    })

    expect(mocks.recordTerms).toHaveBeenCalledWith('accepted')
    expect(result).toBe(true)
    expect(captured.current!.failed).toBe(false)
  })

  it('Given a successful Not now, should record declined and resolve true', async () => {
    mocks.recordTerms.mockResolvedValue({})
    const { captured } = await mount()

    let result: boolean | undefined
    await act(async () => {
      result = await captured.current!.notNow()
    })

    expect(mocks.recordTerms).toHaveBeenCalledWith('declined')
    expect(result).toBe(true)
  })

  it('Given the post fails, should resolve false and flag the failure so the sheet stays', async () => {
    mocks.recordTerms.mockRejectedValue(new Error('offline'))
    const { captured } = await mount()

    let result: boolean | undefined
    await act(async () => {
      result = await captured.current!.accept()
    })

    expect(result).toBe(false)
    expect(captured.current!.failed).toBe(true)
    expect(captured.current!.accepting).toBe(false)
  })

  it('Given an accept in flight, should report accepting and ignore a second tap', async () => {
    let finish!: () => void
    mocks.recordTerms.mockImplementation(
      () => new Promise<void>((resolve) => { finish = resolve }),
    )
    const { captured } = await mount()

    let first!: Promise<boolean>
    await act(async () => {
      first = captured.current!.accept()
    })
    expect(captured.current!.accepting).toBe(true)

    let second: boolean | undefined
    await act(async () => {
      second = await captured.current!.notNow()
    })
    expect(second).toBe(false)
    expect(mocks.recordTerms).toHaveBeenCalledTimes(1)

    await act(async () => {
      finish()
      await first
    })
    expect(captured.current!.accepting).toBe(false)
  })

  it('Given a failure and then the sheet closing, should clear the failure for the next opening', async () => {
    mocks.recordTerms.mockRejectedValue(new Error('offline'))
    const { captured, setVisible } = await mount()
    await act(async () => {
      await captured.current!.accept()
    })

    await setVisible(false)

    expect(captured.current!.failed).toBe(false)
  })

  it('Given a retry after a failure, should clear the failure while it is in flight', async () => {
    mocks.recordTerms.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce({})
    const { captured } = await mount()
    await act(async () => {
      await captured.current!.accept()
    })

    await act(async () => {
      await captured.current!.accept()
    })

    expect(captured.current!.failed).toBe(false)
  })
})
