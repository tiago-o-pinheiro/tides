vi.mock('../../../../core/services/auth', () => ({ authStore: { getState: () => ({ user: { birthDate: '1990-01-01', birthTime: '12:00', birthPlace: 'Barcelona', birthPlaceLat: 41, birthPlaceLng: 2 } }) } }))
vi.mock('../../echoes/astrology-offer-card/astrology-offer-state', () => ({ recordAstrologyOffer: vi.fn(async () => {}) }))
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
const platform = vi.hoisted(() => ({ OS: 'android' }))
vi.mock('react-native', () => ({ Platform: platform }))
import { useSettingsTogglePrefs } from './use-settings-toggle-prefs'
import {
  DEFAULT_NOTIFY_PREFS,
  type NotifyPrefs,
} from '../../../notifications/notify-prefs.types'

const mocks = vi.hoisted(() => ({
  patchMe: vi.fn(async () => ({ astrologyEnabled: true, birthDate: '1990-01-01', birthTime: '12:00', birthPlace: 'Barcelona', birthPlaceLat: 41, birthPlaceLng: 2 })),
  resetAstrologyLayerData: vi.fn(),
  update: vi.fn<(updater: (prev: NotifyPrefs) => NotifyPrefs) => Promise<void>>(
    async () => {},
  ),
  hazeShow: vi.fn(),
  markChoice: vi.fn(async () => {}),
  requestPermissionIfNeeded: vi.fn<() => Promise<'granted' | 'denied' | 'blocked'>>(
    async () => 'granted',
  ),
}))

vi.mock('../../../../core/services/prefs/ios-ai-permission', () => ({
  markIosAiPermissionChoice: vi.fn(async () => {}),
}))

vi.mock('../../../../core/services/prefs/notify-invite', () => ({
  markNotifyChoiceMade: mocks.markChoice,
}))
vi.mock('../../you-edits/patch-me', () => ({ patchMe: mocks.patchMe }))
vi.mock('../../you-edits/reset-astrology-layer-data', () => ({
  resetAstrologyLayerData: mocks.resetAstrologyLayerData,
}))
vi.mock('../../../../common/components', () => ({}))
vi.mock('../../../notifications', () => ({
  requestPermissionIfNeeded: mocks.requestPermissionIfNeeded,
}))
vi.mock('../../../language', () => ({}))

type Args = Parameters<typeof useSettingsTogglePrefs>[0]
type Api = ReturnType<typeof useSettingsTogglePrefs>

const allOff: NotifyPrefs = { ...DEFAULT_NOTIFY_PREFS }

const renderHook = () => {
  const captured: { current: Api | null } = { current: null }
  const Probe = () => {
    captured.current = useSettingsTogglePrefs({
      notifications: {
        prefs: allOff,
        loaded: true,
        permissionGranted: true,
        permission: 'granted',
        requestPermission: vi.fn(async () => {}),
        update: mocks.update,
      },
      haze: { show: mocks.hazeShow } as unknown as Args['haze'],
      t: ((key: string) => key) as Args['t'],
    })
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return captured
}

const lastCascadeResult = (from: NotifyPrefs = allOff): NotifyPrefs => {
  const call = mocks.update.mock.calls.at(-1)
  if (!call) throw new Error('notifications.update was never called')
  return call[0](from)
}

const flush = async () => {
  await act(async () => {
    await Promise.resolve()
    await Promise.resolve()
  })
}

describe('[useSettingsTogglePrefs]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.requestPermissionIfNeeded.mockResolvedValue('granted')
  })

  it.each([
    ['master', 'master'],
    ['a trigger', 'moonPhase'],
  ] as const)('Given the %s toggle is switched, should write the choice marker', async (_name, key) => {
    const captured = renderHook()

    act(() => {
      captured.current?.handleToggleChange(key, true)
    })
    await flush()

    expect(mocks.markChoice).toHaveBeenCalledTimes(1)
  })

  it('Given OS permission is granted, when the master toggle is switched on, should persist master:true without touching any sub-pref', async () => {
    const captured = renderHook()

    act(() => {
      captured.current?.handleToggleChange('master', true)
    })
    await flush()

    expect(mocks.update).toHaveBeenCalledTimes(1)
    expect(lastCascadeResult()).toEqual({ ...allOff, master: true })
  })

  it('Given the OS permission request is denied, when the master toggle is switched on, should never persist master:true', async () => {
    mocks.requestPermissionIfNeeded.mockResolvedValue('denied')
    const captured = renderHook()

    act(() => {
      captured.current?.handleToggleChange('master', true)
    })
    await flush()

    expect(mocks.update).not.toHaveBeenCalled()
  })

  it('Given the OS permission is blocked, when the master toggle is switched on, should never persist master:true', async () => {
    mocks.requestPermissionIfNeeded.mockResolvedValue('blocked')
    const captured = renderHook()

    act(() => {
      captured.current?.handleToggleChange('master', true)
    })
    await flush()

    expect(mocks.update).not.toHaveBeenCalled()
  })

  it('Given a user who deliberately turned moonSign off before, when master is switched on and OS grants permission, should leave moonSign off (must not reinstate a withdrawn consent)', async () => {
    const captured = renderHook()
    const priorState: NotifyPrefs = {
      ...allOff,
      moonPhase: true,
      moonSign: false,
      newInsight: true,
      dailyReminder: true,
    }

    act(() => {
      captured.current?.handleToggleChange('master', true)
    })
    await flush()

    expect(lastCascadeResult(priorState)).toEqual({ ...priorState, master: true })
  })

  it('Given every notification pref on, when the master toggle is switched off, should leave the individual triggers untouched', () => {
    const captured = renderHook()

    act(() => {
      captured.current?.handleToggleChange('master', false)
    })

    expect(
      lastCascadeResult({
        ...allOff,
        master: true,
        moonPhase: true,
        moonSign: true,
        newInsight: true,
        dailyReminder: true,
      }),
    ).toMatchObject({
      master: false,
      moonPhase: true,
      moonSign: true,
      newInsight: true,
      dailyReminder: true,
    })
  })

  it('Given the daily reminder toggled directly off, should not touch the other prefs', () => {
    const captured = renderHook()

    act(() => {
      captured.current?.handleToggleChange('dailyReminder', false)
    })

    expect(
      lastCascadeResult({ ...allOff, master: true, dailyReminder: true }),
    ).toMatchObject({ master: true, dailyReminder: false })
  })
})

describe('[useSettingsTogglePrefs] handleAstrologyLayerChange', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('Given the layer is turned off, should persist astrologyEnabled:false and reset the astrology-layer data', async () => {
    const captured = renderHook()

    await act(async () => {
      await captured.current?.handleAstrologyLayerChange(false)
    })

    expect(mocks.patchMe).toHaveBeenCalledWith({ astrologyEnabled: false })
    expect(mocks.resetAstrologyLayerData).toHaveBeenCalledOnce()
  })

  it('Given the layer is turned back on, should persist astrologyEnabled:true and reset the astrology-layer data too', async () => {
    const captured = renderHook()

    await act(async () => {
      await captured.current?.handleAstrologyLayerChange(true)
    })

    expect(mocks.patchMe).toHaveBeenCalledWith({ astrologyEnabled: true })
    expect(mocks.resetAstrologyLayerData).toHaveBeenCalledOnce()
  })

  it('Given the reset runs, should run it after the patch has landed so the refetch sees the new flag', async () => {
    const order: string[] = []
    mocks.patchMe.mockImplementationOnce(async () => {
      order.push('patch')
      return { astrologyEnabled: false, birthDate: '1990-01-01', birthTime: '12:00', birthPlace: 'Barcelona', birthPlaceLat: 41, birthPlaceLng: 2 }
    })
    mocks.resetAstrologyLayerData.mockImplementationOnce(() => {
      order.push('reset')
    })
    const captured = renderHook()

    await act(async () => {
      await captured.current?.handleAstrologyLayerChange(false)
    })

    expect(order).toEqual(['patch', 'reset'])
  })

  it('Given patchMe rejects, should show the failure haze and never clear caches', async () => {
    mocks.patchMe.mockRejectedValueOnce(new Error('network'))
    const captured = renderHook()

    await act(async () => {
      await captured.current?.handleAstrologyLayerChange(false)
    })

    expect(mocks.hazeShow).toHaveBeenCalledWith(
      expect.objectContaining({ tone: 'unmet', dedupeKey: 'settings.astrology-layer.failed' }),
    )
    expect(mocks.resetAstrologyLayerData).not.toHaveBeenCalled()
  })
})
