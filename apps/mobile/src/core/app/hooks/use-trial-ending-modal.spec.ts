import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { useTrialEndingModal } from './use-trial-ending-modal'

const mocks = vi.hoisted(() => ({
  announceForAccessibility: vi.fn(),
  hasTrialEndingShown: vi.fn(() => false),
  markTrialEndingShown: vi.fn(async () => {}),
}))

vi.mock('react-native', () => ({
  AccessibilityInfo: { announceForAccessibility: mocks.announceForAccessibility },
}))

vi.mock('../../../modules/language', () => ({
  useTranslate: () => (id: string) => id,
}))

vi.mock('../../services/prefs', () => ({
  hasTrialEndingShown: mocks.hasTrialEndingShown,
  markTrialEndingShown: mocks.markTrialEndingShown,
}))

type Api = ReturnType<typeof useTrialEndingModal>
type Props = Parameters<typeof useTrialEndingModal>[0]

const SETTLE_MS = 1600

const buildProps = (overrides: Partial<Props> = {}): Props => ({
  criticalHydrationDone: true,
  trialLapsed: true,
  paywallEnabled: true,
  hasStoreEntitlement: false,
  blocked: false,
  onOpenPaywall: vi.fn(),
  ...overrides,
})

const renderHook = (overrides: Partial<Props> = {}) => {
  const base = buildProps(overrides)
  const captured: { current: Api | null } = { current: null }
  const Probe = (props: Props) => {
    captured.current = useTrialEndingModal(props)
    return null
  }
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, base))
  })
  const update = (next: Partial<Props>) => {
    act(() => {
      renderer.update(createElement(Probe, { ...base, ...next }))
    })
  }
  return { captured, update, props: base }
}

const settle = () => {
  act(() => {
    vi.advanceTimersByTime(SETTLE_MS)
  })
}

describe('[useTrialEndingModal]', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    mocks.announceForAccessibility.mockClear()
    mocks.hasTrialEndingShown.mockReset().mockReturnValue(false)
    mocks.markTrialEndingShown.mockClear()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given the trial already lapsed at the first launch, should stay hidden through the settle and arrive once it clears', () => {
    const { captured } = renderHook()

    expect(captured.current!.visible).toBe(false)

    act(() => {
      vi.advanceTimersByTime(SETTLE_MS - 1)
    })
    expect(captured.current!.visible).toBe(false)

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(captured.current!.visible).toBe(true)
  })

  it('Given the moment was already shown, should never become visible again', () => {
    mocks.hasTrialEndingShown.mockReturnValue(true)
    const { captured } = renderHook()

    settle()

    expect(captured.current!.visible).toBe(false)
  })

  it('Given the paywall is disabled, should never offer a door that cannot open', () => {
    const { captured } = renderHook({ paywallEnabled: false })

    settle()

    expect(captured.current!.visible).toBe(false)
  })

  it('Given the trial has not lapsed, should never become visible', () => {
    const { captured } = renderHook({ trialLapsed: false })

    settle()

    expect(captured.current!.visible).toBe(false)
  })

  it('Given hydration has not finished, should never become visible', () => {
    const { captured } = renderHook({ criticalHydrationDone: false })

    settle()

    expect(captured.current!.visible).toBe(false)
  })

  it('Given a store entitlement, should spend the occasion without ever showing the moment', () => {
    const { captured } = renderHook({ hasStoreEntitlement: true, trialLapsed: false })

    settle()

    expect(captured.current!.visible).toBe(false)
    expect(mocks.markTrialEndingShown).toHaveBeenCalledTimes(1)
  })

  it('Given no store entitlement, should leave the occasion unspent until an exit is taken', () => {
    renderHook()

    settle()

    expect(mocks.markTrialEndingShown).not.toHaveBeenCalled()
  })

  it('Given the moment is blocked, should wait rather than arrive over the blocking surface', () => {
    const { captured, update } = renderHook({ blocked: true })

    settle()
    expect(captured.current!.visible).toBe(false)

    update({ blocked: false })
    act(() => {
      vi.advanceTimersByTime(0)
    })
    expect(captured.current!.visible).toBe(true)
  })

  it('Given the moment becomes visible, should announce its label for a screen reader', () => {
    renderHook()

    settle()

    expect(mocks.announceForAccessibility).toHaveBeenCalledWith(
      'today.trial-ending.label',
    )
  })

  it('Given the free branch is taken, should close, spend the occasion, and open nothing', () => {
    const { captured, props } = renderHook()
    settle()

    act(() => {
      captured.current!.onStay()
    })

    expect(captured.current!.visible).toBe(false)
    expect(mocks.markTrialEndingShown).toHaveBeenCalledTimes(1)
    expect(props.onOpenPaywall).not.toHaveBeenCalled()
  })

  it('Given the plans are opened, should close and spend the occasion before the paywall opens', () => {
    const { captured, props } = renderHook()
    settle()

    act(() => {
      captured.current!.onSeePlans()
    })

    expect(captured.current!.visible).toBe(false)
    expect(mocks.markTrialEndingShown).toHaveBeenCalledTimes(1)
    expect(props.onOpenPaywall).toHaveBeenCalledTimes(1)
  })

  it('Given the moment was dismissed, should not return on a later eligible pass in the same session', () => {
    mocks.hasTrialEndingShown.mockReturnValue(false)
    const { captured, update } = renderHook()
    settle()

    act(() => {
      captured.current!.onStay()
    })
    mocks.hasTrialEndingShown.mockReturnValue(true)
    update({})

    settle()

    expect(captured.current!.visible).toBe(false)
  })
})
