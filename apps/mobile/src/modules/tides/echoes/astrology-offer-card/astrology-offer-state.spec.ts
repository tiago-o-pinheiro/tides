import { beforeEach, describe, expect, it, vi } from 'vitest'

const storage = vi.hoisted(() => ({
  value: null as string | null,
  get: vi.fn<() => Promise<string | null>>(),
  set: vi.fn<(key: string, value: string) => Promise<void>>(),
}))
vi.mock('expo-secure-store', () => ({ getItemAsync: storage.get, setItemAsync: storage.set }))

const relaunch = async () => {
  vi.resetModules()
  return import('./astrology-offer-state')
}

beforeEach(() => {
  vi.resetModules()
  storage.value = null
  storage.get.mockReset().mockImplementation(async () => storage.value)
  storage.set.mockReset().mockImplementation(async (_key, value) => { storage.value = value })
})

describe('[J.1] once on this phone', () => {
  it('records shown before offering and never repeats on remount or relaunch', async () => {
    const first = await relaunch()
    expect(await first.claimAstrologyOffer()).toBe(true)
    expect(storage.set).toHaveBeenCalledWith(first.ASTROLOGY_OFFER_KEY, 'shown')
    expect(await first.claimAstrologyOffer()).toBe(false)
    expect(await (await relaunch()).claimAstrologyOffer()).toBe(false)
  })

  it('keeps Ahora no dismissed after relaunch and after an astrology round trip', async () => {
    const first = await relaunch()
    await first.claimAstrologyOffer()
    await first.recordAstrologyOffer('dismissed')
    expect(storage.value).toBe('dismissed')
    const next = await relaunch()
    expect(await next.claimAstrologyOffer()).toBe(false)
    await next.recordAstrologyOffer('shown')
    expect(storage.value).toBe('dismissed')
    expect(await (await relaunch()).claimAstrologyOffer()).toBe(false)
  })

  it('uses the same phone record across accounts', async () => {
    const first = await relaunch()
    await first.recordAstrologyOffer('dismissed')
    expect(await (await relaunch()).claimAstrologyOffer()).toBe(false)
    expect(storage.set.mock.calls.every(([key]) => key === first.ASTROLOGY_OFFER_KEY)).toBe(true)
  })

  it('grants only one concurrent claim', async () => {
    const state = await relaunch()
    expect(await Promise.all([state.claimAstrologyOffer(), state.claimAstrologyOffer()])).toEqual([true, false])
    expect(storage.set).toHaveBeenCalledTimes(1)
  })

  it.each(['corrupt-json', 'unknown', ''])('fails closed for existing corrupt state %j', async (value) => {
    storage.value = value
    expect(await (await relaunch()).claimAstrologyOffer()).toBe(false)
    expect(storage.set).not.toHaveBeenCalled()
  })

  it('does not display when storage cannot be read', async () => {
    storage.get.mockRejectedValue(new Error('locked'))
    const state = await relaunch()
    expect(await state.claimAstrologyOffer()).toBe(false)
    expect(await state.claimAstrologyOffer()).toBe(false)
  })

  it('does not display when shown cannot be persisted', async () => {
    storage.set.mockRejectedValue(new Error('full'))
    expect(await (await relaunch()).claimAstrologyOffer()).toBe(false)
  })
})
