import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Models } from '@tides/models'
import { MATURITY_PROXY_DAYS, MATURITY_PROXY_ENTRIES } from '../../../lib/is-cold-start'

const mocks = vi.hoisted(() => ({
  os: 'android', carried: true, user: null as Models.User | null,
  claim: vi.fn<() => Promise<boolean>>(), record: vi.fn(async () => {}),
}))
vi.mock('react-native', () => ({ Platform: { get OS() { return mocks.os } } }))
vi.mock('@tides/ui/hooks/use-platform-feature', () => ({ usePlatformFeature: () => mocks.carried }))
vi.mock('../../../../../core/services/auth', () => ({ useAuth: () => ({ user: mocks.user }) }))
vi.mock('../astrology-offer-state', () => ({ claimAstrologyOffer: mocks.claim, recordAstrologyOffer: mocks.record }))
import { useAstrologyOffer } from './use-astrology-offer'

const matureUser = () => ({
  id: 'one', createdAt: new Date(Date.now() - (MATURITY_PROXY_DAYS + 1) * 86_400_000).toISOString(),
  entryCount: MATURITY_PROXY_ENTRIES, astrologyEnabled: false,
} as Models.User)
let tree: TestRenderer.ReactTestRenderer | undefined
const mount = async (patternPresent = false) => {
  const opened = vi.fn()
  const result: { current: ReturnType<typeof useAstrologyOffer> | null } = { current: null }
  const Probe = () => { result.current = useAstrologyOffer(patternPresent, opened); return null }
  await act(async () => { tree = TestRenderer.create(createElement(Probe)) })
  return { result, opened, update: async () => { await act(async () => { tree!.update(createElement(Probe)) }) } }
}
beforeEach(() => {
  mocks.os = 'android'; mocks.carried = true; mocks.user = matureUser()
  mocks.claim.mockReset().mockResolvedValue(true); mocks.record.mockClear()
})
afterEach(() => { act(() => tree?.unmount()); tree = undefined })

describe('[J.1] Android offer eligibility', () => {
  it.each([1, 10, MATURITY_PROXY_ENTRIES - 1])('does not offer before the established archive at %i entries', async (count) => {
    mocks.user = { ...matureUser(), entryCount: count }
    const { result } = await mount()
    expect(result.current?.visible).toBe(false)
    expect(mocks.claim).not.toHaveBeenCalled()
  })
  it('uses the existing age threshold as well as the archive count', async () => {
    mocks.user = { ...matureUser(), createdAt: new Date().toISOString() }
    const { result } = await mount()
    expect(result.current?.visible).toBe(false)
    expect(mocks.claim).not.toHaveBeenCalled()
  })
  it('offers for a mature archive without fetching or changing any profile field', async () => {
    const { result } = await mount()
    expect(result.current?.visible).toBe(true)
    expect(mocks.claim).toHaveBeenCalledTimes(1)
  })
  it('accepts an earned pattern as the existing maturity proxy', async () => {
    mocks.user = { ...matureUser(), entryCount: 0, createdAt: new Date().toISOString() }
    expect((await mount(true)).result.current?.visible).toBe(true)
  })
  it('dismisses locally and opens setup only on the explicit add action', async () => {
    const { result, opened } = await mount()
    expect(opened).not.toHaveBeenCalled()
    act(() => result.current?.open())
    expect(mocks.record).toHaveBeenCalledWith('dismissed')
    expect(opened).toHaveBeenCalledTimes(1)
    expect(result.current?.visible).toBe(false)
  })
  it('keeps Ahora no local with no setup action', async () => {
    const { result, opened } = await mount()
    act(() => result.current?.dismiss())
    expect(result.current?.visible).toBe(false)
    expect(opened).not.toHaveBeenCalled()
    expect(mocks.record).toHaveBeenCalledWith('dismissed')
  })
  it('never re-asks after astrology is switched on and back off', async () => {
    const view = await mount()
    mocks.user = { ...matureUser(), astrologyEnabled: true, birthDate: '1990-01-01', birthTime: '12:00', birthPlace: 'Barcelona', birthPlaceLat: 41, birthPlaceLng: 2 }
    await view.update()
    expect(view.result.current?.visible).toBe(false)
    expect(mocks.record).toHaveBeenCalledWith('shown')
    mocks.claim.mockResolvedValue(false)
    mocks.user = matureUser()
    await view.update()
    expect(view.result.current?.visible).toBe(false)
  })
  it('does not read or write the offer record on iOS even for an old astrology account', async () => {
    mocks.os = 'ios'; mocks.carried = false
    mocks.user = { ...matureUser(), astrologyEnabled: true }
    expect((await mount()).result.current?.visible).toBe(false)
    expect(mocks.claim).not.toHaveBeenCalled()
    expect(mocks.record).not.toHaveBeenCalled()
  })
  it('does not offer to a signed-out account', async () => {
    mocks.user = null
    expect((await mount()).result.current?.visible).toBe(false)
    expect(mocks.claim).not.toHaveBeenCalled()
  })
})

describe('[J.1] account boundary on a shared phone', () => {
  it('does not carry a visible offer into another account', async () => {
    const view = await mount()
    expect(view.result.current?.visible).toBe(true)
    mocks.claim.mockResolvedValue(false)
    mocks.user = { ...matureUser(), id: 'two' }
    await view.update()
    expect(view.result.current?.visible).toBe(false)
  })
})
