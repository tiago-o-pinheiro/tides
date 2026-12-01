import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  status: { current: 'unavailable' as 'unavailable' | 'off' | 'on' | 'denied' },
  marker: vi.fn<() => Promise<boolean>>(async () => false),
}))

vi.mock('../use-apple-health', () => ({
  useAppleHealth: () => ({ status: mocks.status.current, toggle: vi.fn() }),
}))
vi.mock('../apple-health-pref', () => ({ readAppleHealthWriteHeld: mocks.marker }))

import { useAppleHealthWriteHeld } from './use-apple-health-write-held'

const held = async (): Promise<boolean> => {
  const latest: { current: boolean | null } = { current: null }
  const Probe = () => {
    latest.current = useAppleHealthWriteHeld()
    return null
  }
  await act(async () => {
    TestRenderer.create(createElement(Probe))
  })
  return latest.current as boolean
}

describe('[useAppleHealthWriteHeld]', () => {
  beforeEach(() => {
    mocks.status.current = 'unavailable'
    mocks.marker.mockResolvedValue(false)
  })

  it('Given Health is unavailable, should not hold', async () => {
    expect(await held()).toBe(false)
  })

  it('Given the device was never asked, should not hold', async () => {
    mocks.status.current = 'off'
    expect(await held()).toBe(false)
  })

  it('Given permission is on, should hold', async () => {
    mocks.status.current = 'on'
    expect(await held()).toBe(true)
  })

  it('Given permission was revoked after a grant, should still hold', async () => {
    mocks.status.current = 'denied'
    mocks.marker.mockResolvedValue(true)
    expect(await held()).toBe(true)
  })

  it('Given a denial at the first ask, should not hold', async () => {
    mocks.status.current = 'denied'
    expect(await held()).toBe(false)
  })
})
