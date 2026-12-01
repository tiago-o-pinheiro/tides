import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { usePaywall } from './use-paywall'

const mocks = vi.hoisted(() => ({
  yearlyPkg: {
    identifier: 'yearly',
    product: {
      identifier: 'tides_plus_yearly',
      priceString: 'R$ 58,90',
      pricePerMonthString: 'R$ 4,90' as string | null,
    },
  },
  monthlyPkg: {
    identifier: 'monthly',
    product: {
      identifier: 'tides_plus_monthly',
      priceString: 'R$ 6,90',
      pricePerMonthString: 'R$ 6,90' as string | null,
    },
  },
  offering: { identifier: 'default' } as object | null,
  purchase: vi.fn(),
  restore: vi.fn(),
  refetchOfferings: vi.fn(() => Promise.resolve()),
  getTrialEligibility: vi.fn(() => Promise.resolve('eligible')),
  hazeShow: vi.fn(),
}))

vi.mock('expo-haptics', () => ({
  impactAsync: vi.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('../../../../core/services/purchases', () => ({
  usePremium: () => ({
    yearlyPackage: mocks.yearlyPkg,
    monthlyPackage: mocks.monthlyPkg,
    offering: mocks.offering,
    purchase: mocks.purchase,
    restore: mocks.restore,
    refetchOfferings: mocks.refetchOfferings,
  }),
  getTrialEligibility: mocks.getTrialEligibility,
}))

vi.mock('../../../../common/components', () => ({
  useHaze: () => ({ show: mocks.hazeShow }),
}))

vi.mock('../../../language', () => ({
  useTranslate:
    () =>
    (id: string, replace?: Record<string, string>) =>
      replace ? `${id}|${Object.values(replace).join('|')}` : id,
}))

type Api = ReturnType<typeof usePaywall>

const renderPaywall = () => {
  const captured: { current: Api | null } = { current: null }
  const onDismiss = vi.fn()
  const Probe = () => {
    captured.current = usePaywall({ onDismiss })
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  const get = (): Api => {
    if (!captured.current) throw new Error('hook did not run')
    return captured.current
  }
  return { get, onDismiss }
}

const flushAsync = async (): Promise<void> => {
  await act(async () => {})
}

describe('[usePaywall]', () => {
  beforeEach(() => {
    mocks.purchase.mockReset()
    mocks.restore.mockReset()
    mocks.refetchOfferings.mockReset().mockResolvedValue(undefined)
    mocks.getTrialEligibility
      .mockReset()
      .mockImplementation(() => new Promise(() => {}))
    mocks.hazeShow.mockReset()
    mocks.yearlyPkg.product.pricePerMonthString = 'R$ 4,90'
    mocks.offering = { identifier: 'default' }
  })

  it('Given a fresh paywall, should default to the yearly plan and idle status', () => {
    const { get } = renderPaywall()
    expect(get().plan).toBe('yearly')
    expect(get().status).toBe('idle')
    expect(get().selectedPackage).toBe(mocks.yearlyPkg)
  })

  it('Given a store-provided monthly equivalent, should interpolate it into the yearly sub line', () => {
    const { get } = renderPaywall()
    expect(get().lines[0]).toMatchObject({
      plan: 'yearly',
      price: 'R$ 58,90',
      sub: 'paywall.plan.yearly.sub|R$ 4,90',
    })
  })

  it('Given a null monthly equivalent, should omit the yearly sub line entirely', () => {
    mocks.yearlyPkg.product.pricePerMonthString = null
    const { get } = renderPaywall()
    expect(get().lines[0]?.plan).toBe('yearly')
    expect(get().lines[0]).not.toHaveProperty('sub')
  })

  it('Given both packages, should keep the monthly line without a sub', () => {
    const { get } = renderPaywall()
    expect(get().lines[1]).toEqual({
      plan: 'monthly',
      name: 'paywall.plan.monthly',
      price: 'R$ 6,90',
      caption: 'paywall.plan.monthly.caption',
    })
  })

  it('Given a tap on Monthly, should move the selection to the monthly plan', () => {
    const { get } = renderPaywall()
    act(() => {
      get().select('monthly')
    })
    expect(get().plan).toBe('monthly')
    expect(get().selectedPackage).toBe(mocks.monthlyPkg)
  })

  it('Given a successful commit, should purchase the selected package, haze, and dismiss', async () => {
    mocks.purchase.mockResolvedValue(undefined)
    const { get, onDismiss } = renderPaywall()
    await act(async () => {
      await get().commit()
    })
    expect(mocks.purchase).toHaveBeenCalledWith(mocks.yearlyPkg)
    expect(mocks.hazeShow).toHaveBeenCalledTimes(1)
    expect(onDismiss).toHaveBeenCalledTimes(1)
    expect(get().status).toBe('success')
  })

  it('Given a store failure on commit, should surface the error state without dismissing', async () => {
    mocks.purchase.mockRejectedValue(new Error('store unreachable'))
    const { get, onDismiss } = renderPaywall()
    await act(async () => {
      await get().commit()
    })
    expect(get().status).toBe('error')
    expect(onDismiss).not.toHaveBeenCalled()
  })

  it('Given a user-cancelled purchase, should settle back to idle silently', async () => {
    mocks.purchase.mockRejectedValue({ userCancelled: true })
    const { get, onDismiss } = renderPaywall()
    await act(async () => {
      await get().commit()
    })
    expect(get().status).toBe('idle')
    expect(onDismiss).not.toHaveBeenCalled()
    expect(mocks.hazeShow).not.toHaveBeenCalled()
  })

  it('Given a restore that finds an entitlement, should haze with paywall.restore.haze and dismiss', async () => {
    mocks.restore.mockResolvedValue(true)
    const { get, onDismiss } = renderPaywall()
    await act(async () => {
      await get().restorePurchases()
    })
    expect(mocks.restore).toHaveBeenCalledTimes(1)
    expect(mocks.hazeShow).toHaveBeenCalledTimes(1)
    expect(mocks.hazeShow.mock.calls[0]?.[0]).toMatchObject({
      message: 'paywall.restore.haze',
      tone: 'acknowledged',
    })
    expect(onDismiss).toHaveBeenCalledTimes(1)
    expect(get().restoreMessage).toBeNull()
  })

  it('Given a restore that finds nothing, should show the quiet none-found line and stay on the paywall', async () => {
    mocks.restore.mockResolvedValue(false)
    const { get, onDismiss } = renderPaywall()
    await act(async () => {
      await get().restorePurchases()
    })
    expect(get().restoreMessage).toBe('none-found')
    expect(mocks.hazeShow).not.toHaveBeenCalled()
    expect(onDismiss).not.toHaveBeenCalled()
  })

  it('Given a restore store failure, should show the store-error line in the shared slot', async () => {
    mocks.restore.mockRejectedValue(new Error('store unreachable'))
    const { get, onDismiss } = renderPaywall()
    await act(async () => {
      await get().restorePurchases()
    })
    expect(get().restoreMessage).toBe('store-error')
    expect(mocks.hazeShow).not.toHaveBeenCalled()
    expect(onDismiss).not.toHaveBeenCalled()
  })

  it('Given a restore already in flight, a second tap should be a no-op (re-entry guard)', async () => {
    let resolveRestore: (value: boolean) => void = () => {}
    mocks.restore.mockImplementation(
      () =>
        new Promise<boolean>((resolve) => {
          resolveRestore = resolve
        }),
    )
    const { get } = renderPaywall()

    let first: Promise<void> = Promise.resolve()
    act(() => {
      first = get().restorePurchases()
    })
    expect(get().restoring).toBe(true)

    await act(async () => {
      await get().restorePurchases()
    })
    expect(mocks.restore).toHaveBeenCalledTimes(1)

    await act(async () => {
      resolveRestore(false)
      await first
    })
    expect(get().restoring).toBe(false)
  })

  it('Given a plan selection, should clear any lingering restore message', async () => {
    mocks.restore.mockResolvedValue(false)
    const { get } = renderPaywall()
    await act(async () => {
      await get().restorePurchases()
    })
    expect(get().restoreMessage).toBe('none-found')

    act(() => {
      get().select('monthly')
    })
    expect(get().restoreMessage).toBeNull()
  })

  it('Given the offering is missing at open, should silently refetch offerings on mount', () => {
    mocks.offering = null
    renderPaywall()
    expect(mocks.refetchOfferings).toHaveBeenCalledTimes(1)
  })

  it('Given the offering is present at open, should not refetch on mount', () => {
    renderPaywall()
    expect(mocks.refetchOfferings).not.toHaveBeenCalled()
  })

  it('Given the retry link, should refetch offerings and clear the message slot', async () => {
    mocks.restore.mockResolvedValue(false)
    const { get } = renderPaywall()
    await act(async () => {
      await get().restorePurchases()
    })
    act(() => {
      get().retryPlans()
    })
    expect(mocks.refetchOfferings).toHaveBeenCalledTimes(1)
    expect(get().restoreMessage).toBeNull()
  })

  it('Given intro-offer eligibility, should show the trial variant', async () => {
    mocks.getTrialEligibility.mockResolvedValue('eligible')
    const { get } = renderPaywall()
    await flushAsync()
    expect(get().showTrial).toBe(true)
  })

  it('Given notEligible, should fall back to the plain variant', async () => {
    mocks.getTrialEligibility.mockResolvedValue('notEligible')
    const { get } = renderPaywall()
    await flushAsync()
    expect(get().showTrial).toBe(false)
  })

  it('Given unknown eligibility, should never promise the trial (plain variant)', async () => {
    mocks.getTrialEligibility.mockResolvedValue('unknown')
    const { get } = renderPaywall()
    await flushAsync()
    expect(get().showTrial).toBe(false)
  })

  it('Before eligibility resolves, should default to the plain variant', () => {
    const { get } = renderPaywall()
    expect(get().showTrial).toBe(false)
  })
})
