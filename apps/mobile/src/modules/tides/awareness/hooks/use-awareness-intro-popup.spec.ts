import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  announceForAccessibility: vi.fn(),
}))

vi.mock('react-native', () => ({
  AccessibilityInfo: { announceForAccessibility: mocks.announceForAccessibility },
}))

vi.mock('@tides/styleguide', () => ({
  delay: { ambient: 600 },
  duration: { normal: 180 },
}))

vi.mock('../../../language', () => ({
  useTranslate: () => (id: string) => id,
}))

const SETTLE_MS = 1600
const LEGAL_EXIT_AND_BREATH_MS = 180 + 600

type Props = {
  hydrated: boolean
  onboarded: boolean
  hasCheckedIn: boolean
  onboardedThisLaunch: boolean
  offerable: boolean
  introShown: boolean
  termsCurrent: boolean
  readOnly: boolean
  legalSheetVisible: boolean
  blocked: boolean
}

const BASE_PROPS: Props = {
  hydrated: true,
  onboarded: true,
  hasCheckedIn: true,
  onboardedThisLaunch: false,
  offerable: true,
  introShown: false,
  termsCurrent: true,
  readOnly: false,
  legalSheetVisible: false,
  blocked: false,
}

type Api = { visible: boolean; close: () => void }

const renderHook = async (overrides: Partial<Props> = {}) => {
  vi.resetModules()
  const { useAwarenessIntroPopup } = await import('./use-awareness-intro-popup')

  let props: Props = { ...BASE_PROPS, ...overrides }
  const captured: { current: Api | null } = { current: null }
  const Probe = (probeProps: Props) => {
    captured.current = useAwarenessIntroPopup(probeProps)
    return null
  }

  let renderer!: TestRenderer.ReactTestRenderer
  await act(async () => {
    renderer = TestRenderer.create(createElement(Probe, props))
  })

  const update = async (next: Partial<Props>) => {
    props = { ...props, ...next }
    await act(async () => {
      renderer.update(createElement(Probe, props))
    })
  }

  const advance = async (ms: number) => {
    await act(async () => {
      vi.advanceTimersByTime(ms)
    })
  }

  return { captured, update, advance }
}

describe('[useAwarenessIntroPopup]', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    mocks.announceForAccessibility.mockClear()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given every condition holds, should appear once the settle clears and announce itself', async () => {
    const { captured, advance } = await renderHook()

    await advance(SETTLE_MS - 1)
    expect(captured.current!.visible).toBe(false)

    await advance(1)
    expect(captured.current!.visible).toBe(true)
    expect(mocks.announceForAccessibility).toHaveBeenCalledWith('awareness.consent.title')
  })

  it.each<[string, Partial<Props>]>([
    ['the intro was shown', { introShown: true }],
    ['the account is not offerable', { offerable: false }],
    ['the Terms are not current', { termsCurrent: false }],
    ['Today is read-only', { readOnly: true }],
    ['the account is not onboarded', { onboarded: false }],
    ['the account had no check-in', { hasCheckedIn: false }],
    ['the shell has not hydrated', { hydrated: false }],
  ])('Given %s, should never appear', async (_condition, override) => {
    const { captured, advance } = await renderHook(override)

    await advance(SETTLE_MS * 4)

    expect(captured.current!.visible).toBe(false)
  })

  it('Given another sheet, the safety concern, or another tab holds the shell when the settle clears, should stay away for the whole launch', async () => {
    const { captured, update, advance } = await renderHook({ blocked: true })

    await advance(SETTLE_MS)
    await update({ blocked: false })
    await advance(SETTLE_MS * 4)

    expect(captured.current!.visible).toBe(false)
  })

  it('Given the first check-in is saved after launch, should not appear until the next launch', async () => {
    const { captured, update, advance } = await renderHook({ hasCheckedIn: false })

    await advance(SETTLE_MS * 2)
    await update({ hasCheckedIn: true })
    await advance(SETTLE_MS * 4)

    expect(captured.current!.visible).toBe(false)
  })

  it('Given onboarding finished this launch with its first entry saved in the wizard, should leave the arrival alone and appear on the next launch', async () => {
    const firstLaunch = await renderHook({ hasCheckedIn: true, onboardedThisLaunch: true })

    await firstLaunch.advance(SETTLE_MS * 4)
    expect(firstLaunch.captured.current!.visible).toBe(false)

    const nextLaunch = await renderHook({ hasCheckedIn: true, onboardedThisLaunch: false })

    await nextLaunch.advance(SETTLE_MS)
    expect(nextLaunch.captured.current!.visible).toBe(true)
  })

  it('Given the legal sheet is open, should wait, and appear a breath after it closes with Accept', async () => {
    const { captured, update, advance } = await renderHook({
      legalSheetVisible: true,
      termsCurrent: false,
    })

    await advance(SETTLE_MS * 2)
    expect(captured.current!.visible).toBe(false)

    await update({ legalSheetVisible: false, termsCurrent: true })
    await advance(LEGAL_EXIT_AND_BREATH_MS - 1)
    expect(captured.current!.visible).toBe(false)

    await advance(1)
    expect(captured.current!.visible).toBe(true)
  })

  it('Given the legal sheet closed with Not now, should never appear', async () => {
    const { captured, update, advance } = await renderHook({
      legalSheetVisible: true,
      termsCurrent: false,
    })

    await update({ legalSheetVisible: false, readOnly: true })
    await advance(SETTLE_MS * 4)

    expect(captured.current!.visible).toBe(false)
  })

  it('Given it appeared and was closed, should not come back this launch', async () => {
    const { captured, advance } = await renderHook()
    await advance(SETTLE_MS)
    expect(captured.current!.visible).toBe(true)

    await act(async () => {
      captured.current!.close()
    })
    await advance(SETTLE_MS * 4)

    expect(captured.current!.visible).toBe(false)
  })
})
