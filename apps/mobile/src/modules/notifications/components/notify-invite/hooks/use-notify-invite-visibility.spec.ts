import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  readState: vi.fn(),
  markSeen: vi.fn(),
  hasChoice: vi.fn(),
  getPrefs: vi.fn(),
}))

vi.mock('../../../../../core/services/prefs/notify-invite', () => ({
  readNotifyInviteState: mocks.readState,
  markNotifyInviteSeen: mocks.markSeen,
  hasMadeNotifyChoice: mocks.hasChoice,
}))
vi.mock('../../../notify-prefs', () => ({ getNotifyPrefs: mocks.getPrefs }))

const DEFAULTS = { master: false, moonPhase: false, moonSign: false, newInsight: false, dailyReminder: false }

import { useNotifyInviteVisibility } from './use-notify-invite-visibility'

type Probe = ReturnType<typeof useNotifyInviteVisibility>

const mount = async () => {
  const seen: { current: Probe | null } = { current: null }
  const Host = () => {
    seen.current = useNotifyInviteVisibility('user-1')
    return null
  }
  let renderer!: TestRenderer.ReactTestRenderer
  await act(async () => {
    renderer = TestRenderer.create(createElement(Host))
  })
  return { renderer, seen }
}

describe('[useNotifyInviteVisibility]', () => {
  beforeEach(() => {
    mocks.readState.mockReset()
    mocks.markSeen.mockReset().mockResolvedValue(undefined)
    mocks.hasChoice.mockReset().mockResolvedValue(false)
    mocks.getPrefs.mockReset().mockResolvedValue(DEFAULTS)
  })

  it('Given an eligible, unseen account with untouched persisted defaults, should be visible', async () => {
    mocks.readState.mockResolvedValue({ eligible: true, seen: false })
    const { seen } = await mount()
    expect(seen.current?.visible).toBe(true)
  })

  it.each([
    ['not eligible', { eligible: false, seen: false }],
    ['already seen', { eligible: true, seen: true }],
  ])('Given %s, should stay hidden and never mark seen on unmount', async (_name, state) => {
    mocks.readState.mockResolvedValue(state)
    const { renderer, seen } = await mount()
    expect(seen.current?.visible).toBe(false)
    act(() => renderer.unmount())
    expect(mocks.markSeen).not.toHaveBeenCalled()
  })

  it.each(['master', 'moonPhase', 'moonSign', 'newInsight', 'dailyReminder'])(
    'Given a stored true for %s, should stay hidden',
    async (key) => {
      mocks.readState.mockResolvedValue({ eligible: true, seen: false })
      mocks.getPrefs.mockResolvedValue({ ...DEFAULTS, [key]: true })
      const { seen } = await mount()
      expect(seen.current?.visible).toBe(false)
    },
  )

  it('Given the choice marker is present, should stay hidden', async () => {
    mocks.readState.mockResolvedValue({ eligible: true, seen: false })
    mocks.hasChoice.mockResolvedValue(true)
    const { seen } = await mount()
    expect(seen.current?.visible).toBe(false)
  })

  it('Given the invite state read throws, should stay hidden', async () => {
    mocks.readState.mockRejectedValue(new Error('boom'))
    const { seen } = await mount()
    expect(seen.current?.visible).toBe(false)
  })

  it('Given the prefs read throws, should stay hidden', async () => {
    mocks.readState.mockResolvedValue({ eligible: true, seen: false })
    mocks.getPrefs.mockRejectedValue(new Error('boom'))
    const { seen } = await mount()
    expect(seen.current?.visible).toBe(false)
  })

  it('Given a visible invitation, should mark seen on markSeen and again on unmount', async () => {
    mocks.readState.mockResolvedValue({ eligible: true, seen: false })
    const { renderer, seen } = await mount()
    act(() => seen.current?.markSeen())
    expect(mocks.markSeen).toHaveBeenCalledWith('user-1')
    mocks.markSeen.mockClear()
    act(() => renderer.unmount())
    expect(mocks.markSeen).toHaveBeenCalledWith('user-1')
  })

  it('Given an unmount before the read resolves, should not become visible nor mark seen', async () => {
    let resolve: (state: { eligible: boolean; seen: boolean }) => void = () => {}
    mocks.readState.mockReturnValue(new Promise((done) => { resolve = done }))
    const { renderer } = await mount()
    act(() => renderer.unmount())
    await act(async () => resolve({ eligible: true, seen: false }))
    expect(mocks.markSeen).not.toHaveBeenCalled()
  })
})
