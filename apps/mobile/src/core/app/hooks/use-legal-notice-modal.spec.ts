import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  announceForAccessibility: vi.fn(),
  readLegalNoticeAck: vi.fn(
    async (_userId: string): Promise<string | null> => null,
  ),
  markLegalNoticeAcknowledged: vi.fn(
    async (_userId: string, _version: string): Promise<void> => {},
  ),
  version: 'privacy:1.3|terms:1.3',
  effectiveAt: Date.parse('2026-08-20T00:00:00Z'),
}))

vi.mock('react-native', () => ({
  AccessibilityInfo: { announceForAccessibility: mocks.announceForAccessibility },
}))

vi.mock('../../../modules/language', () => ({
  useTranslate: () => (id: string) => id,
}))

vi.mock('../../services/prefs', () => ({
  readLegalNoticeAck: mocks.readLegalNoticeAck,
  markLegalNoticeAcknowledged: mocks.markLegalNoticeAcknowledged,
}))

vi.mock('../../constants/legal-notice', () => ({
  LEGAL_NOTICE_VERSION: mocks.version,
  LEGAL_NOTICE_EFFECTIVE_AT: mocks.effectiveAt,
}))

const SETTLE_MS = 1600

type Account = {
  id: string
  createdAt: string
  onboardedAt: string | null
  termsAcceptedVersion?: string | null
}

type Props = {
  criticalHydrationDone: boolean
  account: Account | null
  blocked: boolean
}

const BEFORE_PUBLICATION: Account = {
  id: 'user-1',
  createdAt: '2026-05-01T10:00:00Z',
  onboardedAt: '2026-05-01T10:05:00Z',
}

const AFTER_PUBLICATION: Account = {
  id: 'user-2',
  createdAt: '2026-09-01T10:00:00Z',
  onboardedAt: '2026-09-01T10:05:00Z',
}

const BASE_PROPS: Props = {
  criticalHydrationDone: true,
  account: BEFORE_PUBLICATION,
  blocked: false,
}

type Api = {
  visible: boolean
  onDismiss: () => void
}

const renderHook = async (overrides: Partial<Props> = {}) => {
  vi.resetModules()
  const { useLegalNoticeModal } = await import('./use-legal-notice-modal')

  let props: Props = { ...BASE_PROPS, ...overrides }
  const captured: { current: Api | null } = { current: null }
  const Probe = (probeProps: Props) => {
    captured.current = useLegalNoticeModal(probeProps)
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

describe('[useLegalNoticeModal]', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    mocks.announceForAccessibility.mockClear()
    mocks.markLegalNoticeAcknowledged.mockClear()
    mocks.readLegalNoticeAck.mockReset().mockResolvedValue(null)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given no stored acknowledgement on an account that predates publication, should appear once the settle clears', async () => {
    const { captured, advance } = await renderHook()

    expect(captured.current!.visible).toBe(false)

    await advance(SETTLE_MS - 1)
    expect(captured.current!.visible).toBe(false)

    await advance(1)
    expect(captured.current!.visible).toBe(true)
  })

  it('Given a stored pair matching the current documents, should never appear', async () => {
    mocks.readLegalNoticeAck.mockResolvedValue(mocks.version)
    const { captured, advance } = await renderHook()

    await advance(SETTLE_MS * 4)

    expect(captured.current!.visible).toBe(false)
  })

  it('Given a stored pair from the previous documents, should appear', async () => {
    mocks.readLegalNoticeAck.mockResolvedValue('privacy:1.1|terms:1.2')
    const { captured, advance } = await renderHook()

    await advance(SETTLE_MS)

    expect(captured.current!.visible).toBe(true)
  })

  it('Given an account created after publication, should never appear and should record the acknowledgement silently', async () => {
    const { captured, advance } = await renderHook({ account: AFTER_PUBLICATION })

    await advance(SETTLE_MS * 4)

    expect(captured.current!.visible).toBe(false)
    expect(mocks.markLegalNoticeAcknowledged).toHaveBeenCalledWith(
      AFTER_PUBLICATION.id,
      mocks.version,
    )
  })

  it('Given an account created at the exact publication instant, should treat it as post-publication', async () => {
    const { captured, advance } = await renderHook({
      account: {
        id: 'user-3',
        createdAt: new Date(mocks.effectiveAt).toISOString(),
        onboardedAt: '2026-08-20T00:05:00Z',
      },
    })

    await advance(SETTLE_MS * 4)

    expect(captured.current!.visible).toBe(false)
  })

  it('Given an account created one millisecond before publication, should appear', async () => {
    const { captured, advance } = await renderHook({
      account: {
        id: 'user-4',
        createdAt: new Date(mocks.effectiveAt - 1).toISOString(),
        onboardedAt: '2026-08-19T23:00:00Z',
      },
    })

    await advance(SETTLE_MS)

    expect(captured.current!.visible).toBe(true)
  })

  it('Given the notice is on screen, should not have written the acknowledgement yet', async () => {
    const { captured, advance } = await renderHook()

    await advance(SETTLE_MS)

    expect(captured.current!.visible).toBe(true)
    expect(mocks.markLegalNoticeAcknowledged).not.toHaveBeenCalled()
  })

  it('Given the notice is dismissed without a decision, should hide it and record nothing', async () => {
    const { captured, advance } = await renderHook()
    await advance(SETTLE_MS)

    await act(async () => {
      captured.current!.onDismiss()
    })

    expect(captured.current!.visible).toBe(false)
    expect(mocks.markLegalNoticeAcknowledged).not.toHaveBeenCalled()
  })

  it('Given a dismissal without a decision, should not return within the same launch', async () => {
    const { captured, advance } = await renderHook()
    await advance(SETTLE_MS)
    await act(async () => {
      captured.current!.onDismiss()
    })

    await advance(SETTLE_MS * 4)

    expect(captured.current!.visible).toBe(false)
  })

  it('Given the server already holds the current version for the account, should never appear', async () => {
    const { captured, advance } = await renderHook({
      account: { ...BEFORE_PUBLICATION, termsAcceptedVersion: mocks.version },
    })

    await advance(SETTLE_MS * 4)

    expect(captured.current!.visible).toBe(false)
  })

  it('Given the server holds an older version, should still appear', async () => {
    const { captured, advance } = await renderHook({
      account: { ...BEFORE_PUBLICATION, termsAcceptedVersion: 'privacy:1.1|terms:1.2' },
    })

    await advance(SETTLE_MS)

    expect(captured.current!.visible).toBe(true)
  })

  it('Given a reopen request from Today or Settings, should open at once, ignoring the settle and a current local acknowledgement', async () => {
    mocks.readLegalNoticeAck.mockResolvedValue(mocks.version)
    const { captured } = await renderHook()
    const { requestLegalNoticeReopen } = await import('../../services/legal-notice/legal-notice-reopen')

    await act(async () => {
      requestLegalNoticeReopen()
    })

    expect(captured.current!.visible).toBe(true)
  })

  it('Given a reopened notice that is dismissed, should not be re-shown by the launch selection', async () => {
    const { captured, advance } = await renderHook()
    const { requestLegalNoticeReopen } = await import('../../services/legal-notice/legal-notice-reopen')

    await act(async () => {
      requestLegalNoticeReopen()
    })
    await act(async () => {
      captured.current!.onDismiss()
    })
    await advance(SETTLE_MS * 4)

    expect(captured.current!.visible).toBe(false)
  })

  it('Given onboarding is unfinished, should never appear', async () => {
    const { captured, advance } = await renderHook({
      account: { ...BEFORE_PUBLICATION, onboardedAt: null },
    })

    await advance(SETTLE_MS * 4)

    expect(captured.current!.visible).toBe(false)
  })

  it('Given hydration has not finished, should hold the notice back', async () => {
    const { captured, advance, update } = await renderHook({
      criticalHydrationDone: false,
    })

    await advance(SETTLE_MS * 4)
    expect(captured.current!.visible).toBe(false)

    await update({ criticalHydrationDone: true })
    await advance(0)
    expect(captured.current!.visible).toBe(true)
  })

  it('Given another sheet holds the screen when the settle clears, should yield for the rest of the launch even after that sheet closes', async () => {
    const { captured, advance, update } = await renderHook({ blocked: true })

    await advance(SETTLE_MS)
    expect(captured.current!.visible).toBe(false)

    await update({ blocked: false })
    await advance(SETTLE_MS * 4)

    expect(captured.current!.visible).toBe(false)
  })

  it('Given the notice becomes visible, should announce it for assistive technology', async () => {
    const { advance } = await renderHook()

    await advance(SETTLE_MS)

    expect(mocks.announceForAccessibility).toHaveBeenCalledWith(
      'legal.notice.a11y.announce',
    )
  })

  it('Given no signed-in account, should never appear', async () => {
    const { captured, advance } = await renderHook({ account: null })

    await advance(SETTLE_MS * 4)

    expect(captured.current!.visible).toBe(false)
    expect(mocks.markLegalNoticeAcknowledged).not.toHaveBeenCalled()
  })
})
