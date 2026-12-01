import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { AWARENESS_CONSENT_VERSIONS, type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  postConsent: vi.fn(),
  show: vi.fn(),
  invalidate: vi.fn(),
  user: null as Models.User | null,
  setAuthed: vi.fn(),
}))

vi.mock('../../awareness/awareness.api', () => ({ postAwarenessConsent: mocks.postConsent }))
vi.mock('../../../../core/services/auth', () => ({
  authStore: {
    getState: () => ({ user: mocks.user }),
    setAuthed: (next: Models.User) => {
      mocks.user = next
      mocks.setAuthed(next)
    },
  },
}))
vi.mock('../../awareness/hooks/use-awareness-view', () => ({
  invalidateAwarenessViews: mocks.invalidate,
}))
vi.mock('../../../../common/components', () => ({}))
vi.mock('../../../language', () => ({ getActiveLanguage: () => 'es' }))

import { useAwarenessToggle } from './use-awareness-toggle'

const t = ((key: string) => key) as Parameters<typeof useAwarenessToggle>[0]['t']
const haze = { show: mocks.show, dismissAll: vi.fn(), dedupeReset: vi.fn() }

const renderToggle = () => {
  let api: ReturnType<typeof useAwarenessToggle> | undefined
  const Probe = () => {
    api = useAwarenessToggle({ haze, t })
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  const handler = (next: false) => api!.handleAwarenessChange(next)
  handler.announce = () => api!.announceAwarenessOn()
  return handler
}

const userWith = (awarenessConsent: Models.AwarenessConsentStanding | undefined): Models.User =>
  ({ id: 'u1', ...(awarenessConsent === undefined ? {} : { awarenessConsent }) }) as Models.User

describe('[useAwarenessToggle]', () => {
  beforeEach(() => {
    mocks.postConsent.mockReset().mockResolvedValue({})
    mocks.show.mockReset()
    mocks.invalidate.mockReset()
    mocks.setAuthed.mockReset()
    mocks.user = userWith('granted')
  })

  it('Given the switch turned off, should withdraw consent and flip the user before the server answers', async () => {
    let release!: () => void
    mocks.postConsent.mockReturnValue(new Promise<void>((resolve) => { release = resolve }))

    const toggle = renderToggle()
    let pending!: Promise<void>
    act(() => {
      pending = toggle(false)
    })

    expect(mocks.user?.awarenessConsent).toBe('withdrawn')
    expect(mocks.postConsent).toHaveBeenCalledWith({
      decision: 'withdrawn',
      locale: 'es',
      version: AWARENESS_CONSENT_VERSIONS.es.version,
    })
    expect(mocks.invalidate).not.toHaveBeenCalled()

    release()
    await act(async () => {
      await pending
    })
  })

  it('Given the switch turned off and saved, should refetch the view and say it stopped', async () => {
    await renderToggle()(false)

    expect(mocks.invalidate).toHaveBeenCalledTimes(1)
    expect(mocks.show).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'you.data.awareness.toast.off', tone: 'acknowledged' }),
    )
  })

  it('Given the grant landed through the intro, should say it picked up without posting anything itself', () => {
    mocks.user = userWith('granted')

    renderToggle().announce()

    expect(mocks.postConsent).not.toHaveBeenCalled()
    expect(mocks.show).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'you.data.awareness.toast.on', tone: 'acknowledged' }),
    )
  })

  it('Given the save fails, should roll the switch back, leave the view alone and say so gently', async () => {
    mocks.postConsent.mockRejectedValue(new Error('offline'))

    await renderToggle()(false)

    expect(mocks.user?.awarenessConsent).toBe('granted')
    expect(mocks.invalidate).not.toHaveBeenCalled()
    expect(mocks.show).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'settings.save.unmet.haze', tone: 'unmet' }),
    )
  })

  it('Given no stored choice and a failed save, should roll back to no stored choice', async () => {
    mocks.user = userWith(undefined)
    mocks.postConsent.mockRejectedValue(new Error('offline'))

    await renderToggle()(false)

    expect(mocks.user).not.toHaveProperty('awarenessConsent')
  })
})
