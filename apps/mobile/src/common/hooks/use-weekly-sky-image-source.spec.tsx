import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import type { ImageURISource } from 'react-native'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  carriesAstrology: true,
  token: 'tok-1' as string | null,
  status: 'authed',
  tokenReads: 0,
}))

vi.mock('@tides/ui/hooks/use-platform-feature', () => ({
  usePlatformFeature: () => mocks.carriesAstrology,
}))
vi.mock('../../core/services/auth/api-client', () => ({ baseURL: 'https://api.test/api' }))
vi.mock('../../core/services/auth/token-storage', () => ({
  getAccessToken: () => {
    mocks.tokenReads += 1
    return Promise.resolve(mocks.token)
  },
}))
vi.mock('../../core/services/auth/auth-store', () => ({
  useAuth: () => ({ status: mocks.status }),
}))

import { useWeeklySkyImageSource } from './use-weekly-sky-image-source'

let observed: ImageURISource | null = null

const Probe = ({ weekKey }: { weekKey: string | null }) => {
  observed = useWeeklySkyImageSource(weekKey)
  return null
}

const mount = async (weekKey: string | null) => {
  await act(async () => {
    TestRenderer.create(createElement(Probe, { weekKey }))
  })
}

describe('useWeeklySkyImageSource', () => {
  beforeEach(() => {
    mocks.carriesAstrology = true
    mocks.token = 'tok-1'
    mocks.tokenReads = 0
    observed = null
  })

  it('Given a week key and a token, should return the sky-images uri with the bearer header', async () => {
    await mount('2026-11-02')

    expect(observed).toEqual({
      uri: 'https://api.test/api/sky-images/2026-11-02',
      headers: { Authorization: 'Bearer tok-1' },
    })
  })

  it('Given no token, should return the uri without headers', async () => {
    mocks.token = null
    await mount('2026-11-02')

    expect(observed).toEqual({ uri: 'https://api.test/api/sky-images/2026-11-02' })
  })

  it('Given a platform without astrology, should return null and read no token', async () => {
    mocks.carriesAstrology = false
    await mount('2026-11-02')

    expect(observed).toBeNull()
    expect(mocks.tokenReads).toBe(0)
  })

  it('Given a null week key, should return null and read no token', async () => {
    await mount(null)

    expect(observed).toBeNull()
    expect(mocks.tokenReads).toBe(0)
  })
})
