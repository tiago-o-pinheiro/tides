vi.mock('../../../echoes/astrology-offer-card/astrology-offer-state', () => ({ recordAstrologyOffer: vi.fn(async () => {}) }))
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { isPlatformFeatureAvailable, type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  patchMe: vi.fn<() => Promise<Models.User>>(() =>
    Promise.resolve({ astrologyEnabled: true, birthDate: '1990-01-01', birthTime: '12:00', birthPlace: 'Barcelona', birthPlaceLat: 41, birthPlaceLng: 2 } as Models.User),
  ),
  resetAstrologyLayerData: vi.fn(),
  hazeShow: vi.fn(),
  astrologyCarried: true,
  user: null as Models.User | null,
}))

vi.mock('@tides/ui/hooks/use-platform-feature', () => ({
  usePlatformFeature: () => mocks.astrologyCarried,
}))

vi.mock('./apple-health-detail', () => ({ AppleHealthDetail: () => null }))

vi.mock('../../../../../core/services/auth/auth-store', () => ({
  useAuth: () => ({ user: mocks.user }),
}))
vi.mock('../../../you-edits/patch-me', () => ({
  patchMe: mocks.patchMe,
}))
vi.mock('../../../you-edits/reset-astrology-layer-data', () => ({
  resetAstrologyLayerData: mocks.resetAstrologyLayerData,
}))
vi.mock('../../../../../core/services/purchases/use-premium', () => ({
  usePremium: () => ({ paywallEnabled: true }),
}))
vi.mock('../../../../../common/components', () => ({
  useHaze: () => ({ show: mocks.hazeShow, dismissAll: vi.fn(), dedupeReset: vi.fn() }),
}))
vi.mock('../../../../language', () => ({
  useLanguage: () => ({ language: 'en', setLanguage: vi.fn() }),
  useTranslate: () => (id: string) => id,
}))
vi.mock('../../../../notifications', () => ({
  useNotifyPrefsContext: () => ({
    prefs: {
      master: false,
      moonPhase: false,
      moonSign: false,
      newInsight: false,
      dailyReminder: false,
      dailyReminderHour: 20,
    },
    loaded: true,
    permission: 'unknown',
    requestPermission: vi.fn(),
    update: vi.fn(),
  }),
}))
vi.mock('../../../settings-wheel/hooks/use-settings-toggle-prefs', () => ({
  useSettingsTogglePrefs: () => ({
    handleToggleChange: vi.fn(),
    handleAiReflectionsChange: vi.fn(),
    handleResurfacingChange: vi.fn(),
    handleAstrologyLayerChange: vi.fn(),
  }),
}))

const { stub } = vi.hoisted(() => ({
  stub: (label: string) => {
    const Stub = (props: Record<string, unknown>) =>
      createElement('Stub', { label, ...props })
    return Stub
  },
}))

vi.mock('./name-detail', () => ({ NameDetail: stub('name') }))
vi.mock('./email-detail', () => ({ EmailDetail: stub('email') }))
vi.mock('./language-detail', () => ({ LanguageDetail: stub('language') }))
vi.mock('./lens-detail', () => ({ LensDetail: stub('lens') }))
vi.mock('./theme-detail', () => ({ ThemeDetail: stub('theme') }))
vi.mock('./notify-master-detail', () => ({ NotifyMasterDetail: stub('notify-master') }))
vi.mock('./trigger-detail', () => ({ TriggerDetail: stub('trigger') }))
vi.mock('./hour-detail', () => ({ HourDetail: stub('hour') }))
vi.mock('./location-detail', () => ({ LocationDetail: stub('location') }))
vi.mock('./astrology-layer-detail', () => ({ AstrologyLayerDetail: stub('astrology-toggle') }))
vi.mock('./birth-date-detail', () => ({ BirthDateDetail: stub('birth-date') }))
vi.mock('./birth-time-detail', () => ({ BirthTimeDetail: stub('birth-time') }))
vi.mock('./birth-place-detail', () => ({ BirthPlaceDetail: stub('birth-place') }))
vi.mock('./birth-remove-detail', () => ({ BirthRemoveDetail: stub('birth-remove') }))
vi.mock('./data-toggle-detail', () => ({ DataToggleDetail: stub('data-toggle') }))
vi.mock('./export-detail', () => ({ ExportDetail: stub('export') }))
vi.mock('./delete-detail', () => ({ DeleteDetail: stub('delete') }))
vi.mock('./resources-detail', () => ({ ResourcesDetail: stub('resources') }))
vi.mock('./feedback-detail', () => ({ FeedbackDetail: stub('feedback') }))
vi.mock('./legal-detail', () => ({ LegalDetail: stub('legal') }))
vi.mock('./signout-detail', () => ({ SignoutDetail: stub('signout') }))

import { SettingsDetail } from './settings-detail'
import type { SettingsDetailRoute } from '../../tree/settings-sections.types'

const rowSaveState = {
  isSaving: () => false,
  track: vi.fn(),
  pulse: vi.fn(),
  failure: { get: () => null, set: vi.fn(), clear: vi.fn() },
} as never

const renderRoute = (route: SettingsDetailRoute) => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(SettingsDetail, {
        route,
        onBack: vi.fn(),
        onOpenDetail: vi.fn(),
        dismissSurface: vi.fn(),
        detailIsRoot: false,
        rowSaveState,
      }),
    )
  })
  const label = renderer!.root.findByType('Stub' as never).props.label
  renderer!.unmount()
  return label
}

describe('[SettingsDetail] routing', () => {
  it.each<[SettingsDetailRoute, string]>([
    [{ kind: 'name' }, 'name'],
    [{ kind: 'email' }, 'email'],
    [{ kind: 'language' }, 'language'],
    [{ kind: 'lens' }, 'lens'],
    [{ kind: 'notify-master' }, 'notify-master'],
    [{ kind: 'trigger', id: 'moonPhase' }, 'trigger'],
    [{ kind: 'hour' }, 'hour'],
    [{ kind: 'location' }, 'location'],
    [{ kind: 'astrology-toggle' }, 'astrology-toggle'],
    [{ kind: 'birth-date' }, 'birth-date'],
    [{ kind: 'birth-time' }, 'birth-time'],
    [{ kind: 'birth-place' }, 'birth-place'],
    [{ kind: 'birth-remove' }, 'birth-remove'],
    [{ kind: 'data-toggle', id: 'ai' }, 'data-toggle'],
    [{ kind: 'export' }, 'export'],
    [{ kind: 'delete' }, 'delete'],
    [{ kind: 'resources' }, 'resources'],
    [{ kind: 'feedback' }, 'feedback'],
    [{ kind: 'legal' }, 'legal'],
    [{ kind: 'signout' }, 'signout'],
  ])('Given route %j, should dispatch the %s archetype', (route, expected) => {
    expect(renderRoute(route)).toBe(expected)
  })

  it('Given a pending setup save with place still missing, should advance without enabling', async () => {
    mocks.patchMe.mockClear()
    const onOpenDetail = vi.fn()
    let renderer!: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(
        createElement(SettingsDetail, {
          route: { kind: 'birth-time', pendingEnable: true },
          onBack: vi.fn(),
          onOpenDetail,
          dismissSurface: vi.fn(),
          detailIsRoot: false,
          rowSaveState,
        }),
      )
    })
    const ctx = renderer.root.findByType('Stub' as never).props.ctx

    await act(async () => {
      await ctx.onPendingBirthStepSaved({
        birthDate: '1990-01-01',
        birthTime: '12:00',
        birthPlace: null,
        birthPlaceLat: null,
        birthPlaceLng: null,
      } as Models.User)
    })

    expect(onOpenDetail).toHaveBeenCalledWith({
      kind: 'birth-place',
      pendingEnable: true,
    })
    expect(mocks.patchMe).not.toHaveBeenCalled()
  })

  it('Given the last pending setup save completes the package, should enable explicitly', async () => {
    mocks.patchMe.mockClear()
    mocks.resetAstrologyLayerData.mockClear()
    const onBack = vi.fn()
    const onOpenDetail = vi.fn()
    let renderer!: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(
        createElement(SettingsDetail, {
          route: { kind: 'birth-place', pendingEnable: true },
          onBack,
          onOpenDetail,
          dismissSurface: vi.fn(),
          detailIsRoot: false,
          rowSaveState,
        }),
      )
    })
    const ctx = renderer.root.findByType('Stub' as never).props.ctx

    await act(async () => {
      await ctx.onPendingBirthStepSaved({
        birthDate: '1990-01-01',
        birthTime: '12:00',
        birthPlace: 'Barcelona, Spain',
        birthPlaceLat: 41.38,
        birthPlaceLng: 2.17,
      } as Models.User)
    })

    expect(mocks.patchMe).toHaveBeenCalledWith({ astrologyEnabled: true })
    expect(mocks.resetAstrologyLayerData).toHaveBeenCalledTimes(1)
    expect(onBack).not.toHaveBeenCalled()
    expect(onOpenDetail).toHaveBeenCalledWith({ kind: 'astrology-toggle' })
  })
})

describe('[SettingsDetail] astrology routes when the platform does not carry astrology', () => {
  const astrologyRoutes: SettingsDetailRoute[] = [
    { kind: 'astrology-toggle' },
    { kind: 'birth-date' },
    { kind: 'birth-time', pendingEnable: true },
    { kind: 'birth-place' },
    { kind: 'birth-remove' },
    { kind: 'trigger', id: 'moonSign' },
  ]

  beforeEach(() => {
    mocks.patchMe.mockClear()
    mocks.astrologyCarried = true
    mocks.user = null
  })

  const mountRoute = (route: SettingsDetailRoute) => {
    const onBack = vi.fn()
    let renderer!: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(
        createElement(SettingsDetail, {
          route,
          onBack,
          onOpenDetail: vi.fn(),
          dismissSurface: vi.fn(),
          detailIsRoot: false,
          rowSaveState,
        }),
      )
    })
    return { renderer, onBack }
  }

  it.each(astrologyRoutes)('Given route %j, should render nothing and go back', (route) => {
    mocks.astrologyCarried = false
    const { renderer, onBack } = mountRoute(route)
    expect(renderer.toJSON()).toBeNull()
    expect(onBack).toHaveBeenCalledTimes(1)
    expect(mocks.patchMe).not.toHaveBeenCalled()
    renderer.unmount()
  })

  it('Given an unavailable route, should call onBack from an effect after the tree has rendered', () => {
    mocks.astrologyCarried = false
    const order: string[] = []
    const Sibling = () => {
      order.push('sibling-rendered')
      return null
    }
    let renderer!: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(
        createElement(
          'Fragment' as never,
          null,
          createElement(SettingsDetail, {
            route: { kind: 'birth-date' },
            onBack: () => order.push('back'),
            onOpenDetail: vi.fn(),
            dismissSurface: vi.fn(),
            detailIsRoot: false,
            rowSaveState,
          }),
          createElement(Sibling),
        ),
      )
    })
    renderer.unmount()
    expect(order).toEqual(['sibling-rendered', 'back'])
  })

  it('Given a non-astrology trigger route, should still render it', () => {
    mocks.astrologyCarried = false
    const { renderer, onBack } = mountRoute({ kind: 'trigger', id: 'moonPhase' })
    expect(renderer.root.findByType('Stub' as never).props.label).toBe('trigger')
    expect(onBack).not.toHaveBeenCalled()
    renderer.unmount()
  })

  it('Given an astrology-on account, should refuse a stale Moon Sign deep link on iOS and allow it on Android', () => {
    mocks.user = { astrologyEnabled: true } as Models.User
    mocks.astrologyCarried = isPlatformFeatureAvailable('astrology', 'ios')
    const ios = mountRoute({ kind: 'trigger', id: 'moonSign' })
    expect(ios.renderer.toJSON()).toBeNull()
    expect(ios.onBack).toHaveBeenCalledTimes(1)
    ios.renderer.unmount()

    mocks.astrologyCarried = isPlatformFeatureAvailable('astrology', 'android')
    const android = mountRoute({ kind: 'trigger', id: 'moonSign' })
    expect(android.renderer.root.findByType('Stub' as never).props.label).toBe('trigger')
    expect(android.onBack).not.toHaveBeenCalled()
    android.renderer.unmount()
  })
})

describe('[J.2–J.6] interrupted astrology setup', () => {
  const complete = {
    id: 'one', astrologyEnabled: false, birthDate: '1990-01-01', birthTime: '12:00',
    birthPlace: 'Barcelona', birthPlaceLat: 41, birthPlaceLng: 2,
  } as Models.User
  const mountPending = () => {
    const onOpenDetail = vi.fn()
    const onBack = vi.fn()
    const element = (route: SettingsDetailRoute) => createElement(SettingsDetail, {
      route, onOpenDetail, onBack, dismissSurface: vi.fn(), detailIsRoot: false, rowSaveState,
    })
    let tree!: TestRenderer.ReactTestRenderer
    act(() => { tree = TestRenderer.create(element({ kind: 'birth-place', pendingEnable: true })) })
    const callback = tree.root.findByType('Stub' as never).props.ctx.onPendingBirthStepSaved as (user: Models.User) => Promise<void>
    return { tree, callback, onOpenDetail, update: (route: SettingsDetailRoute) => act(() => tree.update(element(route))) }
  }
  beforeEach(() => {
    mocks.astrologyCarried = true; mocks.user = complete
    mocks.patchMe.mockReset().mockResolvedValue({ ...complete, astrologyEnabled: true })
    mocks.hazeShow.mockClear(); mocks.resetAstrologyLayerData.mockClear()
  })

  it('opening setup never writes a setting or confirms success', () => {
    const view = mountPending()
    expect(mocks.patchMe).not.toHaveBeenCalled()
    expect(mocks.hazeShow).not.toHaveBeenCalled()
    act(() => view.tree.unmount())
  })
  it.each([
    [{ birthTime: null }, 'birth-time'],
    [{ birthPlaceLat: null, locationLat: 41, locationLng: 2 }, 'birth-place'],
    [{ birthPlaceLng: Infinity }, 'birth-place'],
    [{ birthPlaceLat: 91 }, 'birth-place'],
  ])('resumes at the missing field for %j without interpreting a current location as birthplace', async (patch, kind) => {
    const view = mountPending()
    await act(async () => { await view.callback({ ...complete, ...patch } as Models.User) })
    expect(view.onOpenDetail).toHaveBeenCalledWith({ kind, pendingEnable: true })
    expect(mocks.patchMe).not.toHaveBeenCalled()
    expect(mocks.hazeShow).not.toHaveBeenCalled()
    act(() => view.tree.unmount())
  })
  it('ignores a field save that returns after leaving and reopening the same editor', async () => {
    const view = mountPending()
    view.update({ kind: 'astrology-toggle' })
    view.update({ kind: 'birth-place', pendingEnable: true })
    await act(async () => { await view.callback(complete) })
    expect(mocks.patchMe).not.toHaveBeenCalled()
    expect(view.onOpenDetail).not.toHaveBeenCalled()
    expect(mocks.hazeShow).not.toHaveBeenCalled()
    act(() => view.tree.unmount())
  })
  it('ignores a field save that returns after the settings surface is dismissed', async () => {
    const view = mountPending()
    act(() => view.tree.unmount())
    await view.callback(complete)
    expect(mocks.patchMe).not.toHaveBeenCalled()
    expect(mocks.hazeShow).not.toHaveBeenCalled()
  })
  it('shows one success haze only after the final server acknowledgement', async () => {
    let finish!: (value: typeof complete) => void
    mocks.patchMe.mockImplementationOnce(() => new Promise((resolve) => { finish = resolve }))
    const view = mountPending()
    let saved!: Promise<void>
    act(() => { saved = view.callback(complete) })
    expect(mocks.hazeShow).not.toHaveBeenCalled()
    expect(view.onOpenDetail).not.toHaveBeenCalled()
    await act(async () => { finish({ ...complete, astrologyEnabled: true }); await saved })
    expect(mocks.hazeShow).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ tone: 'acknowledged', message: 'settings.saved.haze' }))
    expect(view.onOpenDetail).toHaveBeenCalledExactlyOnceWith({ kind: 'astrology-toggle' })
    act(() => view.tree.unmount())
  })
  it('does not announce success or navigate when the final response returns after dismissal', async () => {
    let finish!: (value: typeof complete) => void
    mocks.patchMe.mockImplementationOnce(() => new Promise((resolve) => { finish = resolve }))
    const view = mountPending()
    const saved = view.callback(complete)
    act(() => view.tree.unmount())
    finish({ ...complete, astrologyEnabled: true }); await saved
    expect(mocks.hazeShow).not.toHaveBeenCalled()
    expect(view.onOpenDetail).not.toHaveBeenCalled()
  })
  it('keeps the bundle resumable on final failure and never shows the success haze', async () => {
    mocks.patchMe.mockRejectedValueOnce(new Error('offline'))
    const view = mountPending()
    await act(async () => { await view.callback(complete) })
    expect(mocks.resetAstrologyLayerData).not.toHaveBeenCalled()
    expect(mocks.hazeShow).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ tone: 'unmet' }))
    expect(view.onOpenDetail).toHaveBeenCalledWith({ kind: 'astrology-toggle' })
    act(() => view.tree.unmount())
  })
  it('fails closed if the final server response lacks persisted birthplace coordinates', async () => {
    mocks.patchMe.mockResolvedValueOnce({ ...complete, astrologyEnabled: true, birthPlaceLat: null } as never)
    const view = mountPending()
    await act(async () => { await view.callback(complete) })
    expect(mocks.resetAstrologyLayerData).not.toHaveBeenCalled()
    expect(mocks.hazeShow).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ tone: 'unmet' }))
    act(() => view.tree.unmount())
  })
})
