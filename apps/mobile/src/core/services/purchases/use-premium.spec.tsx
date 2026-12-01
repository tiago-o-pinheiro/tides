import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import type { CustomerInfo } from 'react-native-purchases'
import { PremiumProvider, usePremium, type PremiumContextValue } from './use-premium'

const platform = vi.hoisted(() => ({ OS: 'android' }))
vi.mock('react-native', () => ({ Platform: platform }))

const mocks = vi.hoisted(() => ({
  invalidateQueries: vi.fn(),
  hydrateProfile: vi.fn(() => Promise.resolve()),
  configureRevenueCat: vi.fn(() => true),
  getRevenueCatCustomerInfo: vi.fn(() => Promise.resolve(null)),
  getDefaultOffering: vi.fn(() => Promise.resolve(null as object | null)),
  hasActiveEntitlement: vi.fn(
    (info: { active?: boolean } | null) => info?.active === true,
  ),
  purchaseRevenueCatPackage: vi.fn(),
  restoreRevenueCatPurchases: vi.fn(),
  listener: null as ((info: CustomerInfo) => void) | null,
}))

vi.mock('@tides/react-kit', () => ({
  invalidateQueries: mocks.invalidateQueries,
}))

type MockUser = {
  id: string
  isPremium: boolean
  paywallEnabled: boolean
  trialEndsAt?: string | null
}

const mockUser: { current: MockUser } = {
  current: { id: 'user-1', isPremium: false, paywallEnabled: true },
}

const mockProfileFresh = { current: true }

vi.mock('../auth', () => ({
  useAuth: () => ({ user: mockUser.current, profileFresh: mockProfileFresh.current }),
  hydrateProfile: mocks.hydrateProfile,
}))

vi.mock('./revenuecat', () => ({
  configureRevenueCat: mocks.configureRevenueCat,
  getRevenueCatCustomerInfo: mocks.getRevenueCatCustomerInfo,
  getDefaultOffering: mocks.getDefaultOffering,
  hasActiveEntitlement: mocks.hasActiveEntitlement,
  purchaseRevenueCatPackage: mocks.purchaseRevenueCatPackage,
  restoreRevenueCatPurchases: mocks.restoreRevenueCatPurchases,
  addCustomerInfoListener: (listener: (info: CustomerInfo) => void) => {
    mocks.listener = listener
    return () => {
      mocks.listener = null
    }
  },
}))

const entitledInfo = { active: true } as unknown as CustomerInfo
const unentitledInfo = { active: false } as unknown as CustomerInfo

const renderPremium = async () => {
  const captured: { current: PremiumContextValue | null } = { current: null }
  const Probe = () => {
    captured.current = usePremium()
    return null
  }
  const buildTree = () =>
    createElement(PremiumProvider, { children: createElement(Probe) as ReactNode })
  let renderer!: TestRenderer.ReactTestRenderer
  await act(async () => {
    renderer = TestRenderer.create(buildTree())
  })
  const get = (): PremiumContextValue => {
    if (!captured.current) throw new Error('hook did not run')
    return captured.current
  }
  const rerender = async (): Promise<void> => {
    await act(async () => {
      renderer.update(buildTree())
    })
  }
  return { get, rerender }
}

describe('[usePremium]', () => {
  beforeEach(() => {
    platform.OS = 'android'
    mocks.invalidateQueries.mockReset()
    mocks.hydrateProfile.mockReset().mockResolvedValue(undefined)
    mocks.configureRevenueCat.mockReset().mockReturnValue(true)
    mocks.getRevenueCatCustomerInfo.mockReset().mockResolvedValue(null)
    mocks.getDefaultOffering.mockReset().mockResolvedValue(null)
    mocks.purchaseRevenueCatPackage.mockReset()
    mocks.restoreRevenueCatPurchases.mockReset()
    mocks.listener = null
    mockUser.current = { id: 'user-1', isPremium: false, paywallEnabled: true }
    mockProfileFresh.current = true
  })

  it('Given iOS, should keep Tides+ closed even when the server flag is on', async () => {
    platform.OS = 'ios'
    const { get } = await renderPremium()

    expect(get().paywallEnabled).toBe(false)
    expect(get().offering).toBeNull()
    expect(mocks.configureRevenueCat).not.toHaveBeenCalled()
    await act(async () => {
      expect(await get().restore()).toBe(false)
      await get().refetchOfferings()
    })
    expect(mocks.restoreRevenueCatPurchases).not.toHaveBeenCalled()
    expect(mocks.getDefaultOffering).not.toHaveBeenCalled()
  })

  it('Given a restore that returns an active entitlement, restore() should resolve true and hydrate the profile', async () => {
    mocks.restoreRevenueCatPurchases.mockResolvedValue(entitledInfo)
    const { get } = await renderPremium()

    let entitled = false
    await act(async () => {
      entitled = await get().restore()
    })

    expect(entitled).toBe(true)
    expect(mocks.hydrateProfile).toHaveBeenCalled()
    expect(get().isPremium).toBe(true)
  })

  it('Given a restore with no entitlement, restore() should resolve false', async () => {
    mocks.restoreRevenueCatPurchases.mockResolvedValue(unentitledInfo)
    const { get } = await renderPremium()

    let entitled = true
    await act(async () => {
      entitled = await get().restore()
    })

    expect(entitled).toBe(false)
    expect(get().isPremium).toBe(false)
  })

  it('Given an entitlement flip via the CustomerInfo listener, should invalidate the insights and insight query caches', async () => {
    const { get } = await renderPremium()
    expect(get().isPremium).toBe(false)
    expect(mocks.invalidateQueries).not.toHaveBeenCalled()

    await act(async () => {
      mocks.listener?.(entitledInfo)
    })

    expect(get().isPremium).toBe(true)
    expect(mocks.invalidateQueries).toHaveBeenCalledWith(['insights'])
    expect(mocks.invalidateQueries).toHaveBeenCalledWith(['insight'])
  })

  it('Given no entitlement change, should never invalidate the content caches', async () => {
    await renderPremium()

    await act(async () => {
      mocks.listener?.(unentitledInfo)
    })

    expect(mocks.invalidateQueries).not.toHaveBeenCalled()
  })

  it('refetchOfferings should adopt a newly reachable offering and keep the previous one on a null refetch', async () => {
    const offering = { identifier: 'default' }
    const { get } = await renderPremium()
    expect(get().offering).toBeNull()

    mocks.getDefaultOffering.mockResolvedValue(offering)
    await act(async () => {
      await get().refetchOfferings()
    })
    expect(get().offering).toBe(offering)

    mocks.getDefaultOffering.mockResolvedValue(null)
    await act(async () => {
      await get().refetchOfferings()
    })
    expect(get().offering).toBe(offering)
  })

  it('Given the server reports paywallEnabled: false, should never configure the RevenueCat SDK and report paywallEnabled false', async () => {
    mockUser.current = { id: 'user-1', isPremium: false, paywallEnabled: false }

    const { get } = await renderPremium()

    expect(mocks.configureRevenueCat).not.toHaveBeenCalled()
    expect(mocks.getRevenueCatCustomerInfo).not.toHaveBeenCalled()
    expect(mocks.getDefaultOffering).not.toHaveBeenCalled()
    expect(get().paywallEnabled).toBe(false)
    expect(get().isPremium).toBe(false)
    expect(get().isLoading).toBe(false)
  })

  it('Given the server reports paywallEnabled: false, an entitlement listener flip should never reach the app (SDK never attached)', async () => {
    mockUser.current = { id: 'user-1', isPremium: false, paywallEnabled: false }

    const { get } = await renderPremium()
    expect(mocks.listener).toBeNull()

    mocks.listener?.(entitledInfo)

    expect(get().isPremium).toBe(false)
    expect(mocks.invalidateQueries).not.toHaveBeenCalled()
  })

  it('Given the server reports paywallEnabled: true, should report paywallEnabled true on the context', async () => {
    const { get } = await renderPremium()

    expect(get().paywallEnabled).toBe(true)
  })

  it('Given a cache-rendered user with a stale paywallEnabled: true but the server profile has not landed this session, should report paywallEnabled false and never configure RevenueCat', async () => {
    mockProfileFresh.current = false

    const { get } = await renderPremium()

    expect(get().paywallEnabled).toBe(false)
    expect(mocks.configureRevenueCat).not.toHaveBeenCalled()
  })

  it('Given profileFresh flips true after the server profile lands, should report paywallEnabled true once it does', async () => {
    mockProfileFresh.current = false
    const { get, rerender } = await renderPremium()
    expect(get().paywallEnabled).toBe(false)

    mockProfileFresh.current = true
    await rerender()

    expect(get().paywallEnabled).toBe(true)
  })

  it('Given a future trialEndsAt and no store entitlement, should report isTrialOnly true and hasStoreEntitlement false', async () => {
    mockUser.current = {
      id: 'user-1',
      isPremium: true,
      paywallEnabled: true,
      trialEndsAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    }

    const { get } = await renderPremium()

    expect(get().isTrialOnly).toBe(true)
    expect(get().hasStoreEntitlement).toBe(false)
  })

  it('Given a future trialEndsAt and a live store entitlement, should report isTrialOnly false and hasStoreEntitlement true', async () => {
    mockUser.current = {
      id: 'user-1',
      isPremium: true,
      paywallEnabled: true,
      trialEndsAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    }
    mocks.getRevenueCatCustomerInfo.mockResolvedValue(
      entitledInfo as unknown as null,
    )

    const { get } = await renderPremium()

    expect(get().isTrialOnly).toBe(false)
    expect(get().hasStoreEntitlement).toBe(true)
  })

  it('Given a past trialEndsAt, should report isTrialOnly false', async () => {
    mockUser.current = {
      id: 'user-1',
      isPremium: false,
      paywallEnabled: true,
      trialEndsAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    }

    const { get } = await renderPremium()

    expect(get().isTrialOnly).toBe(false)
  })

  it('Given a null trialEndsAt, should report isTrialOnly false', async () => {
    mockUser.current = {
      id: 'user-1',
      isPremium: false,
      paywallEnabled: true,
      trialEndsAt: null,
    }

    const { get } = await renderPremium()

    expect(get().isTrialOnly).toBe(false)
    expect(get().hasStoreEntitlement).toBe(false)
  })

  it('Given a past trialEndsAt and no conversion, should report trialLapsed true', async () => {
    mockUser.current = {
      id: 'user-1',
      isPremium: false,
      paywallEnabled: true,
      trialEndsAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    }

    const { get } = await renderPremium()

    expect(get().trialLapsed).toBe(true)
  })

  it('Given a past trialEndsAt but the account converted to premium, should report trialLapsed false', async () => {
    mockUser.current = {
      id: 'user-1',
      isPremium: true,
      paywallEnabled: true,
      trialEndsAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    }

    const { get } = await renderPremium()

    expect(get().trialLapsed).toBe(false)
  })

  it('Given a future trialEndsAt (an active trial), should report trialLapsed false', async () => {
    mockUser.current = {
      id: 'user-1',
      isPremium: false,
      paywallEnabled: true,
      trialEndsAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    }

    const { get } = await renderPremium()

    expect(get().trialLapsed).toBe(false)
  })

  it('Given a null trialEndsAt (an account that never had a trial), should report trialLapsed false', async () => {
    mockUser.current = {
      id: 'user-1',
      isPremium: false,
      paywallEnabled: true,
      trialEndsAt: null,
    }

    const { get } = await renderPremium()

    expect(get().trialLapsed).toBe(false)
  })

  it('Given a past trialEndsAt and a store-subscribed user whose server flag still lags, should report trialLapsed false while the SDK fetch is pending, then settle to false once it resolves', async () => {
    mockUser.current = {
      id: 'user-1',
      isPremium: false,
      paywallEnabled: true,
      trialEndsAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    }
    let resolveCustomerInfo: (info: CustomerInfo | null) => void = () => {}
    mocks.getRevenueCatCustomerInfo.mockReturnValue(
      new Promise<CustomerInfo | null>((resolve) => {
        resolveCustomerInfo = resolve
      }) as unknown as Promise<null>,
    )

    const captured: { current: PremiumContextValue | null } = { current: null }
    const Probe = () => {
      captured.current = usePremium()
      return null
    }
    act(() => {
      TestRenderer.create(
        createElement(PremiumProvider, {
          children: createElement(Probe) as ReactNode,
        }),
      )
    })

    expect(captured.current?.isLoading).toBe(true)
    expect(captured.current?.trialLapsed).toBe(false)

    await act(async () => {
      resolveCustomerInfo(entitledInfo)
      await new Promise((resolve) => setTimeout(resolve, 0))
    })

    expect(captured.current?.isLoading).toBe(false)
    expect(captured.current?.hasStoreEntitlement).toBe(true)
    expect(captured.current?.isPremium).toBe(true)
    expect(captured.current?.trialLapsed).toBe(false)
  })
})
