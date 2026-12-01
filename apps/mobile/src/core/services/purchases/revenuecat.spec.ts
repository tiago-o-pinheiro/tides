import { afterEach, describe, expect, it, vi } from 'vitest'
import type { CustomerInfo } from 'react-native-purchases'

vi.stubGlobal('__DEV__', false)

const sentryMocks = vi.hoisted(() => ({
  captureMessage: vi.fn(),
  captureException: vi.fn(),
}))

vi.mock('@sentry/react-native', () => ({
  captureMessage: sentryMocks.captureMessage,
  captureException: sentryMocks.captureException,
}))

type PurchasesMock = Record<string, unknown>

const INTRO_STATUS = {
  INTRO_ELIGIBILITY_STATUS_UNKNOWN: 0,
  INTRO_ELIGIBILITY_STATUS_INELIGIBLE: 1,
  INTRO_ELIGIBILITY_STATUS_ELIGIBLE: 2,
  INTRO_ELIGIBILITY_STATUS_NO_INTRO_OFFER_EXISTS: 3,
} as const

const loadWith = async (purchases: PurchasesMock, platformOS: string = 'ios') => {
  vi.resetModules()
  vi.doMock('react-native', () => ({ Platform: { OS: platformOS } }))
  vi.doMock('react-native-purchases', () => ({
    default: purchases,
    LOG_LEVEL: { WARN: 'WARN' },
    INTRO_ELIGIBILITY_STATUS: INTRO_STATUS,
  }))
  return import('./revenuecat')
}

const customerInfo = (activeIds: string[]): CustomerInfo => {
  const active: Record<string, unknown> = {}
  for (const id of activeIds) active[id] = { identifier: id }
  return { entitlements: { active } } as unknown as CustomerInfo
}

afterEach(() => {
  delete process.env.EXPO_PUBLIC_REVENUECAT_IOS
  delete process.env.EXPO_PUBLIC_REVENUECAT_ANDROID
  vi.clearAllMocks()
})

describe('[revenuecat adapter]', () => {
  it('Given the native module throws on configure, should mark unavailable and no-op reads', async () => {
    process.env.EXPO_PUBLIC_REVENUECAT_IOS = 'ios_key'
    const rc = await loadWith({
      configure: () => {
        throw new Error('RNPurchases native module is not available')
      },
      getOfferings: vi.fn(),
      getCustomerInfo: vi.fn(),
    })

    expect(rc.configureRevenueCat('user-1')).toBe(false)
    expect(rc.isRevenueCatReady()).toBe(false)
    expect(rc.revenueCatUnavailableReason()).toBe('configure-failed')
    expect(sentryMocks.captureMessage).not.toHaveBeenCalled()
    expect(await rc.getDefaultOffering()).toBeNull()
    expect(await rc.getRevenueCatCustomerInfo()).toBeNull()
    await expect(rc.restoreRevenueCatPurchases()).rejects.toThrow('RevenueCat is not available')
  })

  it('Given no API key, should mark unavailable without touching the SDK', async () => {
    const configure = vi.fn()
    const rc = await loadWith({ configure })

    expect(rc.configureRevenueCat('user-1')).toBe(false)
    expect(configure).not.toHaveBeenCalled()
    expect(rc.isRevenueCatReady()).toBe(false)
    expect(rc.revenueCatUnavailableReason()).toBe('missing-key')
  })

  it('Given a valid key and an available module, should configure with the server user id', async () => {
    process.env.EXPO_PUBLIC_REVENUECAT_IOS = 'ios_key'
    const configure = vi.fn()
    const offering = { identifier: 'default', availablePackages: [], monthly: null, annual: null }
    const rc = await loadWith({
      configure,
      getOfferings: vi.fn(async () => ({ all: { default: offering }, current: null })),
    })

    expect(rc.configureRevenueCat('user-1')).toBe(true)
    expect(configure).toHaveBeenCalledWith({ apiKey: 'ios_key', appUserID: 'user-1' })
    expect(rc.isRevenueCatReady()).toBe(true)
    expect(rc.revenueCatUnavailableReason()).toBeNull()
    expect(sentryMocks.captureMessage).not.toHaveBeenCalled()
    expect(await rc.getDefaultOffering()).toBe(offering)
  })

  it('Given repeated configure for the same user, should not reconfigure the SDK', async () => {
    process.env.EXPO_PUBLIC_REVENUECAT_IOS = 'ios_key'
    const configure = vi.fn()
    const rc = await loadWith({ configure })

    rc.configureRevenueCat('user-1')
    rc.configureRevenueCat('user-1')

    expect(configure).toHaveBeenCalledTimes(1)
  })

  it('hasActiveEntitlement is true only when tides_plus is in the active map', async () => {
    const rc = await loadWith({ configure: vi.fn() })

    expect(rc.hasActiveEntitlement(null)).toBe(false)
    expect(rc.hasActiveEntitlement(customerInfo([]))).toBe(false)
    expect(rc.hasActiveEntitlement(customerInfo(['other']))).toBe(false)
    expect(rc.hasActiveEntitlement(customerInfo(['tides_plus']))).toBe(true)
  })
})

describe('[revenuecat adapter] missing API key alarm', () => {
  it('Given no iOS key, should report the build defect to Sentry at error level while still degrading quietly', async () => {
    const rc = await loadWith({ configure: vi.fn() }, 'ios')

    expect(rc.configureRevenueCat('user-1')).toBe(false)
    expect(rc.revenueCatUnavailableReason()).toBe('missing-key')
    expect(sentryMocks.captureMessage).toHaveBeenCalledTimes(1)

    const [message, options] = sentryMocks.captureMessage.mock.calls[0] as [
      string,
      { level: string; tags: Record<string, string> },
    ]
    expect(message).toContain('RevenueCat API key missing')
    expect(options.level).toBe('error')
    expect(options.tags).toMatchObject({
      operation: 'revenuecat-configure',
      reason: 'missing-key',
      platform: 'ios',
      envVarName: 'EXPO_PUBLIC_REVENUECAT_IOS',
    })
  })

  it('Given repeated configure attempts with the key still missing, should report exactly once per process', async () => {
    const rc = await loadWith({ configure: vi.fn() }, 'ios')

    rc.configureRevenueCat('user-1')
    rc.configureRevenueCat('user-2')
    rc.configureRevenueCat('user-1')

    expect(sentryMocks.captureMessage).toHaveBeenCalledTimes(1)
  })

  it('Given only the Android key on Android, should configure as before with no alarm', async () => {
    process.env.EXPO_PUBLIC_REVENUECAT_ANDROID = 'android_key'
    const configure = vi.fn()
    const rc = await loadWith({ configure }, 'android')

    expect(rc.configureRevenueCat('user-1')).toBe(true)
    expect(configure).toHaveBeenCalledWith({ apiKey: 'android_key', appUserID: 'user-1' })
    expect(rc.revenueCatUnavailableReason()).toBeNull()
    expect(sentryMocks.captureMessage).not.toHaveBeenCalled()
  })
})

describe('[revenuecat adapter] configure failure alarm', () => {
  it('Given Purchases.configure throwing with a key present, should report the exception once per process', async () => {
    process.env.EXPO_PUBLIC_REVENUECAT_IOS = 'ios_key'
    const nativeError = new Error('RNPurchases native module is not available')
    const rc = await loadWith(
      {
        configure: () => {
          throw nativeError
        },
        getOfferings: vi.fn(),
      },
      'ios',
    )

    expect(rc.configureRevenueCat('user-1')).toBe(false)
    expect(rc.configureRevenueCat('user-1')).toBe(false)
    expect(rc.configureRevenueCat('user-2')).toBe(false)

    expect(sentryMocks.captureException).toHaveBeenCalledTimes(1)
    const [reported, options] = sentryMocks.captureException.mock.calls[0] as [
      unknown,
      { tags: Record<string, string> },
    ]
    expect(reported).toBe(nativeError)
    expect(options.tags).toMatchObject({
      operation: 'revenuecat-configure',
      reason: 'configure-failed',
      platform: 'ios',
    })
  })
})

describe('[revenuecat adapter] offerings alarms', () => {
  const offering = (identifier: string) =>
    ({ identifier, availablePackages: [], monthly: null, annual: null }) as never

  const readyWith = async (getOfferings: unknown) => {
    process.env.EXPO_PUBLIC_REVENUECAT_IOS = 'ios_key'
    const rc = await loadWith({ configure: vi.fn(), getOfferings }, 'ios')
    rc.configureRevenueCat('user-1')
    return rc
  }

  it('Given getOfferings throws, should report the exception as fetch-failed and still resolve to null', async () => {
    const storeError = new Error('the network is unreachable')
    const rc = await readyWith(
      vi.fn(async () => {
        throw storeError
      }),
    )

    expect(await rc.getDefaultOffering()).toBeNull()
    expect(sentryMocks.captureException).toHaveBeenCalledTimes(1)

    const [reported, options] = sentryMocks.captureException.mock.calls[0] as [
      unknown,
      { tags: Record<string, string> },
    ]
    expect(reported).toBe(storeError)
    expect(options.tags).toMatchObject({
      operation: 'revenuecat-offerings',
      reason: 'fetch-failed',
      platform: 'ios',
    })
  })

  it('Given offerings without a default or a current one, should name the identifiers RevenueCat actually returned', async () => {
    const rc = await readyWith(
      vi.fn(async () => ({
        all: { tides_default: offering('tides_default'), promo: offering('promo') },
        current: null,
      })),
    )

    expect(await rc.getDefaultOffering()).toBeNull()
    expect(sentryMocks.captureMessage).toHaveBeenCalledTimes(1)

    const [message, options] = sentryMocks.captureMessage.mock.calls[0] as [
      string,
      {
        level: string
        tags: Record<string, string>
        contexts: { revenuecat: { expectedOffering: string; availableOfferings: string[] } }
      },
    ]
    expect(message).toContain('default')
    expect(options.level).toBe('error')
    expect(options.tags).toMatchObject({
      operation: 'revenuecat-offerings',
      reason: 'offering-not-found',
      expectedOffering: 'default',
    })
    expect(options.contexts.revenuecat.expectedOffering).toBe('default')
    expect(options.contexts.revenuecat.availableOfferings).toEqual([
      'tides_default',
      'promo',
    ])
  })

  it('Given a default offering exists, should return it and report nothing', async () => {
    const found = offering('default')
    const rc = await readyWith(vi.fn(async () => ({ all: { default: found }, current: null })))

    expect(await rc.getDefaultOffering()).toBe(found)
    expect(sentryMocks.captureMessage).not.toHaveBeenCalled()
    expect(sentryMocks.captureException).not.toHaveBeenCalled()
  })

  it('Given no default but a current offering, should return current and report nothing', async () => {
    const current = offering('launch')
    const rc = await readyWith(
      vi.fn(async () => ({ all: { launch: current }, current })),
    )

    expect(await rc.getDefaultOffering()).toBe(current)
    expect(sentryMocks.captureMessage).not.toHaveBeenCalled()
    expect(sentryMocks.captureException).not.toHaveBeenCalled()
  })

  it('Given a user retrying the paywall repeatedly, should report each reason exactly once per process', async () => {
    const rc = await readyWith(vi.fn(async () => ({ all: {}, current: null })))

    await rc.getDefaultOffering()
    await rc.getDefaultOffering()
    await rc.getDefaultOffering()

    expect(sentryMocks.captureMessage).toHaveBeenCalledTimes(1)
  })

  it('Given RevenueCat was never configured, should stay silent so the configure alarms are not doubled', async () => {
    const getOfferings = vi.fn(async () => ({ all: {}, current: null }))
    const rc = await loadWith({ configure: vi.fn(), getOfferings }, 'ios')

    expect(rc.isRevenueCatReady()).toBe(false)
    expect(await rc.getDefaultOffering()).toBeNull()
    expect(getOfferings).not.toHaveBeenCalled()
    expect(sentryMocks.captureMessage).not.toHaveBeenCalled()
    expect(sentryMocks.captureException).not.toHaveBeenCalled()
  })
})

describe('[revenuecat adapter] dev console levels', () => {
  const withDevConsole = async (
    body: (console: { warn: ReturnType<typeof vi.fn>; error: ReturnType<typeof vi.fn> }) => Promise<void>,
  ): Promise<void> => {
    const warn = vi.fn()
    const error = vi.fn()
    vi.stubGlobal('__DEV__', true)
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(warn)
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(error)
    try {
      await body({ warn, error })
    } finally {
      warnSpy.mockRestore()
      errorSpy.mockRestore()
      vi.stubGlobal('__DEV__', false)
    }
  }

  it('Given a dev machine with no API key in its env, should warn and never raise a red box', async () => {
    await withDevConsole(async (console) => {
      const rc = await loadWith({ configure: vi.fn() }, 'ios')

      expect(rc.configureRevenueCat('user-1')).toBe(false)
      expect(console.error).not.toHaveBeenCalled()
      expect(console.warn).toHaveBeenCalledTimes(1)
      expect(console.warn.mock.calls[0]?.[0]).toContain('EXPO_PUBLIC_REVENUECAT_IOS is not set')
    })
  })

  it('Given the native module throws on configure in dev, should keep the error level', async () => {
    await withDevConsole(async (console) => {
      process.env.EXPO_PUBLIC_REVENUECAT_IOS = 'ios_key'
      const rc = await loadWith(
        {
          configure: () => {
            throw new Error('RNPurchases native module is not available')
          },
        },
        'ios',
      )

      expect(rc.configureRevenueCat('user-1')).toBe(false)
      expect(console.error).toHaveBeenCalledTimes(1)
      expect(console.error.mock.calls[0]?.[0]).toContain('Purchases.configure() threw')
    })
  })

  it('Given getOfferings throws in dev, should keep the error level', async () => {
    await withDevConsole(async (console) => {
      process.env.EXPO_PUBLIC_REVENUECAT_IOS = 'ios_key'
      const rc = await loadWith(
        {
          configure: vi.fn(),
          setLogLevel: vi.fn(async () => {}),
          getOfferings: vi.fn(async () => {
            throw new Error('the network is unreachable')
          }),
        },
        'ios',
      )
      rc.configureRevenueCat('user-1')

      expect(await rc.getDefaultOffering()).toBeNull()
      expect(console.error).toHaveBeenCalledTimes(1)
      expect(console.error.mock.calls[0]?.[0]).toContain('Purchases.getOfferings() threw')
    })
  })

  it('Given the dashboard names no matching offering in dev, should warn and never raise a red box', async () => {
    await withDevConsole(async (console) => {
      process.env.EXPO_PUBLIC_REVENUECAT_IOS = 'ios_key'
      const rc = await loadWith(
        {
          configure: vi.fn(),
          setLogLevel: vi.fn(async () => {}),
          getOfferings: vi.fn(async () => ({ all: {}, current: null })),
        },
        'ios',
      )
      rc.configureRevenueCat('user-1')

      expect(await rc.getDefaultOffering()).toBeNull()
      expect(console.error).not.toHaveBeenCalled()
      expect(console.warn).toHaveBeenCalledTimes(1)
      expect(console.warn.mock.calls[0]?.[0]).toContain('No offering named "default"')
    })
  })
})

describe('[revenuecat adapter] getTrialEligibility', () => {
  const readyWith = async (
    purchases: PurchasesMock,
    platformOS: string,
  ): Promise<Awaited<ReturnType<typeof loadWith>>> => {
    process.env.EXPO_PUBLIC_REVENUECAT_IOS = 'ios_key'
    process.env.EXPO_PUBLIC_REVENUECAT_ANDROID = 'android_key'
    const rc = await loadWith({ configure: vi.fn(), ...purchases }, platformOS)
    rc.configureRevenueCat('user-1')
    return rc
  }

  type Pkg = Parameters<
    Awaited<ReturnType<typeof loadWith>>['getTrialEligibility']
  >[0]

  const iosPackage = {
    identifier: 'yearly',
    product: { identifier: 'tides_plus_yearly' },
  } as unknown as Pkg

  const androidPackage = (product: Record<string, unknown>): Pkg =>
    ({
      identifier: 'yearly',
      product: { identifier: 'tides_plus_yearly', ...product },
    }) as unknown as Pkg

  it('Given no package or an unready SDK, should return unknown (never promise a trial)', async () => {
    const unready = await loadWith({ configure: vi.fn() })
    expect(await unready.getTrialEligibility(iosPackage)).toBe('unknown')

    const rc = await readyWith({}, 'ios')
    expect(await rc.getTrialEligibility(null)).toBe('unknown')
  })

  it('iOS: should map ELIGIBLE to eligible', async () => {
    const rc = await readyWith(
      {
        checkTrialOrIntroductoryPriceEligibility: vi.fn(async () => ({
          tides_plus_yearly: {
            status: INTRO_STATUS.INTRO_ELIGIBILITY_STATUS_ELIGIBLE,
          },
        })),
      },
      'ios',
    )
    expect(await rc.getTrialEligibility(iosPackage)).toBe('eligible')
  })

  it('iOS: should map INELIGIBLE and NO_INTRO_OFFER_EXISTS to notEligible', async () => {
    const statuses = [
      INTRO_STATUS.INTRO_ELIGIBILITY_STATUS_INELIGIBLE,
      INTRO_STATUS.INTRO_ELIGIBILITY_STATUS_NO_INTRO_OFFER_EXISTS,
    ]
    for (const status of statuses) {
      const rc = await readyWith(
        {
          checkTrialOrIntroductoryPriceEligibility: vi.fn(async () => ({
            tides_plus_yearly: { status },
          })),
        },
        'ios',
      )
      expect(await rc.getTrialEligibility(iosPackage)).toBe('notEligible')
    }
  })

  it('iOS: should map UNKNOWN, a missing product entry, and a thrown check to unknown', async () => {
    const unknownStatus = await readyWith(
      {
        checkTrialOrIntroductoryPriceEligibility: vi.fn(async () => ({
          tides_plus_yearly: {
            status: INTRO_STATUS.INTRO_ELIGIBILITY_STATUS_UNKNOWN,
          },
        })),
      },
      'ios',
    )
    expect(await unknownStatus.getTrialEligibility(iosPackage)).toBe('unknown')

    const missingEntry = await readyWith(
      {
        checkTrialOrIntroductoryPriceEligibility: vi.fn(async () => ({})),
      },
      'ios',
    )
    expect(await missingEntry.getTrialEligibility(iosPackage)).toBe('unknown')

    const throwing = await readyWith(
      {
        checkTrialOrIntroductoryPriceEligibility: vi.fn(async () => {
          throw new Error('store unreachable')
        }),
      },
      'ios',
    )
    expect(await throwing.getTrialEligibility(iosPackage)).toBe('unknown')
  })

  it('Android: should read the default subscription option — free phase means eligible, none means notEligible', async () => {
    const rc = await readyWith({}, 'android')

    const withFreePhase = androidPackage({
      subscriptionOptions: [{ freePhase: { periodDuration: 'P15D' } }],
      defaultOption: { freePhase: { periodDuration: 'P15D' } },
    })
    expect(await rc.getTrialEligibility(withFreePhase)).toBe('eligible')

    const withoutFreePhase = androidPackage({
      subscriptionOptions: [{ freePhase: null }],
      defaultOption: { freePhase: null },
    })
    expect(await rc.getTrialEligibility(withoutFreePhase)).toBe('notEligible')
  })

  it('Android: should return unknown when the product carries no subscription options data', async () => {
    const rc = await readyWith({}, 'android')

    const noOptions = androidPackage({
      subscriptionOptions: null,
      defaultOption: null,
    })
    expect(await rc.getTrialEligibility(noOptions)).toBe('unknown')

    const emptyOptions = androidPackage({
      subscriptionOptions: [],
      defaultOption: null,
    })
    expect(await rc.getTrialEligibility(emptyOptions)).toBe('unknown')
  })
})
