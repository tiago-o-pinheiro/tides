import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { useTrialWelcomeModal } from './use-trial-welcome-modal'

const mocks = vi.hoisted(() => ({
  announceForAccessibility: vi.fn(),
  hasTrialWelcomeShown: vi.fn(() => false),
  markTrialWelcomeShown: vi.fn(async () => {}),
}))

vi.mock('react-native', () => ({
  AccessibilityInfo: { announceForAccessibility: mocks.announceForAccessibility },
}))

vi.mock('../../../modules/language', () => ({
  useTranslate: () => (id: string) => id,
}))

vi.mock('../../services/prefs', () => ({
  hasTrialWelcomeShown: mocks.hasTrialWelcomeShown,
  markTrialWelcomeShown: mocks.markTrialWelcomeShown,
}))

type Api = ReturnType<typeof useTrialWelcomeModal>
type Props = Parameters<typeof useTrialWelcomeModal>[0]

const BASE_PROPS: Props = {
  criticalHydrationDone: true,
  isTrialOnly: true,
  paywallEnabled: true,
  blockedByOtherSheet: false,
}

const renderHook = () => {
  const captured: { current: Api | null } = { current: null }
  const Probe = (props: Props) => {
    captured.current = useTrialWelcomeModal(props)
    return null
  }
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, BASE_PROPS))
  })
  const update = (props: Partial<Props>) => {
    act(() => {
      renderer.update(createElement(Probe, { ...BASE_PROPS, ...props }))
    })
  }
  return { captured, update }
}

describe('[useTrialWelcomeModal]', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    mocks.announceForAccessibility.mockClear()
    mocks.hasTrialWelcomeShown.mockReset().mockReturnValue(false)
    mocks.markTrialWelcomeShown.mockClear()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given all conditions met at mount, should stay hidden before the settle floor and appear once it clears', () => {
    const { captured } = renderHook()

    expect(captured.current!.visible).toBe(false)

    act(() => {
      vi.advanceTimersByTime(999)
    })
    expect(captured.current!.visible).toBe(false)

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(captured.current!.visible).toBe(true)
  })

  it('Given the settle floor has already cleared while a sheet is open, should wait for the sheet to close before appearing', () => {
    const { captured, update } = renderHook()
    update({ blockedByOtherSheet: true })

    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(captured.current!.visible).toBe(false)

    update({ blockedByOtherSheet: false })
    act(() => {
      vi.advanceTimersByTime(0)
    })
    expect(captured.current!.visible).toBe(true)
  })

  it('Given the account is not trial-only, should never become visible', () => {
    const captured: { current: Api | null } = { current: null }
    const Probe = (props: Props) => {
      captured.current = useTrialWelcomeModal(props)
      return null
    }
    act(() => {
      TestRenderer.create(
        createElement(Probe, { ...BASE_PROPS, isTrialOnly: false }),
      )
    })
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(captured.current!.visible).toBe(false)
  })

  it('Given the paywall is off, should never become visible even with an active trial and no stored flag', () => {
    const captured: { current: Api | null } = { current: null }
    const Probe = (props: Props) => {
      captured.current = useTrialWelcomeModal(props)
      return null
    }
    act(() => {
      TestRenderer.create(
        createElement(Probe, { ...BASE_PROPS, paywallEnabled: false }),
      )
    })
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(captured.current!.visible).toBe(false)
  })

  it('Given the welcome was already shown, should never become visible', () => {
    mocks.hasTrialWelcomeShown.mockReturnValue(true)
    const { captured } = renderHook()

    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(captured.current!.visible).toBe(false)
  })

  it('Given hydration finishes after mount, should measure the settle floor from mount, not from when it becomes eligible', () => {
    const { captured, update } = renderHook()
    update({ criticalHydrationDone: false })

    act(() => {
      vi.advanceTimersByTime(800)
    })
    update({ criticalHydrationDone: true })

    act(() => {
      vi.advanceTimersByTime(199)
    })
    expect(captured.current!.visible).toBe(false)

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(captured.current!.visible).toBe(true)
  })

  it('Given visible becomes true, should announce the trial-welcome label for accessibility', () => {
    renderHook()

    act(() => {
      vi.advanceTimersByTime(1000)
    })

    expect(mocks.announceForAccessibility).toHaveBeenCalledWith(
      'today.trial-welcome.label',
    )
  })

  it('Given onClose is called, should hide the modal and mark it shown', () => {
    const { captured } = renderHook()
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(captured.current!.visible).toBe(true)

    act(() => {
      captured.current!.onClose()
    })

    expect(captured.current!.visible).toBe(false)
    expect(mocks.markTrialWelcomeShown).toHaveBeenCalledTimes(1)
  })
})
