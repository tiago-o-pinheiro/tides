import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { clearQueryStore } from '@tides/react-kit'
import { type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({ get: vi.fn(), write: vi.fn(), session: new AbortController() }))

vi.mock('../../../core/services/auth', () => ({
  apiClient: { get: mocks.get },
  authStore: { getState: () => ({ user: { id: 'u1' } }), getSessionSignal: () => mocks.session.signal },
  useAuth: () => ({ user: { id: 'u1' } }),
}))
vi.mock('../../../core/services/cache', () => ({
  dreamsCache: { read: () => null, write: mocks.write },
}))

import { fetchDreamOn, useTodayDream } from './use-today-dream'

const mounted: TestRenderer.ReactTestRenderer[] = []
afterEach(() => { act(() => mounted.splice(0).forEach((tree) => tree.unmount())) })

const harness = (initialEnabled: boolean) => {
  let dream: Models.DreamEntry | null = null
  const Probe = ({ enabled }: { enabled: boolean }) => {
    dream = useTodayDream(enabled)
    return null
  }
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, { enabled: initialEnabled }))
  })
  mounted.push(renderer)
  return {
    dream: () => dream,
    setEnabled: async (enabled: boolean) => {
      await act(async () => {
        renderer.update(createElement(Probe, { enabled }))
      })
    },
  }
}

const flush = () => act(async () => {})

describe('[useTodayDream]', () => {
  beforeEach(() => {
    clearQueryStore()
    mocks.write.mockReset()
    mocks.session = new AbortController()
    mocks.get.mockReset()
    mocks.get.mockResolvedValue([])
  })

  it('drops a day lookup after sign-out before writing to the next session archive', async () => {
    let resolve!: (dreams: Models.DreamEntry[]) => void
    mocks.get.mockReturnValue(new Promise<Models.DreamEntry[]>((done) => { resolve = done }))
    const pending = fetchDreamOn('2026-10-29')
    mocks.session.abort()
    resolve([{ id: 'old-account' } as Models.DreamEntry])
    expect(await pending).toBeNull()
    expect(mocks.write).not.toHaveBeenCalled()
  })

  it('Given the dream journal is off, should not ask the server', async () => {
    const today = harness(false)
    await flush()

    expect(mocks.get).not.toHaveBeenCalled()
    expect(today.dream()).toBeNull()
  })

  it('Given the journal is turned on afterwards, should then ask for the day', async () => {
    const today = harness(false)
    await flush()
    await today.setEnabled(true)
    await flush()

    expect(mocks.get).toHaveBeenCalledTimes(1)
  })
})
