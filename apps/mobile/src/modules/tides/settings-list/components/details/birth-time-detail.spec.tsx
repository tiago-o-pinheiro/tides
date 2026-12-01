import { describe, expect, it, vi } from 'vitest'
import { createElement, useRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { opacity } from '@tides/styleguide'

vi.stubGlobal('__DEV__', false)

const mocks = vi.hoisted(() => ({
  patchMeOptimistic: vi.fn(() => Promise.resolve({ status: 'ok' as const })),
}))

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: mockPrimitive('View'),
    Text: mockPrimitive('Text'),
    Pressable: mockPrimitive('Pressable'),
    Platform: { OS: 'ios' },
    TurboModuleRegistry: { get: () => null, getEnforcing: () => ({}) },
    useWindowDimensions: () => ({ fontScale: 1 }),
    StyleSheet: { create: (styles: unknown) => styles },
  }
})

type Driven = { value: number }

vi.mock('react-native-reanimated', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: { View: mockPrimitive('AnimatedView'), Text: mockPrimitive('AnimatedText') },
    useAnimatedStyle: (fn: () => unknown) => fn(),
    useSharedValue: (initial: number) => {
      const ref = useRef<Driven | null>(null)
      if (!ref.current) ref.current = { value: initial }
      return ref.current
    },
    withTiming: (toValue: number) => toValue,
    interpolateColor: (_value: number, _input: number[], output: string[]) => output[0],
    Easing: { bezier: () => (t: number) => t },
  }
})

vi.mock('expo-haptics', () => ({
  impactAsync: vi.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('@tides/ui/hooks/use-reduce-motion', () => ({
  useReduceMotion: () => false,
}))

vi.mock('../../../../../common/components', () => ({}))

vi.mock('@tides/ui', async () => {
  const { Stepper } = await import('@tides/ui/components/stepper')
  return {
    Stepper,
    Button: (props: Record<string, unknown>) => createElement('Button', props),
    QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
  }
})

vi.mock('../../../shared/hooks', async () => {
  const { useBirthTimeInput } = await import('../../../shared/hooks/use-birth-time-input')
  return { useBirthTimeInput }
})

vi.mock('../../../../../core/services/outbox', () => ({
  patchMeOptimistic: mocks.patchMeOptimistic,
}))

vi.mock('../../../../../core/services/auth', () => ({
  authStore: { getState: () => ({ user: null }) },
}))

vi.mock('../detail-shell', () => ({
  DetailShell: (props: { children?: unknown }) =>
    createElement('DetailShell', {}, props.children as never),
  DetailTitle: (props: { children?: unknown }) =>
    createElement('DetailTitle', {}, props.children as never),
}))

import { BirthTimeDetail } from './birth-time-detail'
import type { SettingsDetailContext } from './settings-detail.types'
import { authStore, useAuth } from '../../../../../core/services/auth/auth-store'

const StoreDetail = ({ ctx, pendingEnable }: { ctx: SettingsDetailContext; pendingEnable: boolean }) => {
  const { user } = useAuth()
  return createElement(BirthTimeDetail, { ctx: { ...ctx, user }, pendingEnable })
}

const contextWith = (birthTime: string | null) =>
  ({
    t: (id: string) => id,
    user: { birthTime },
    haze: { show: vi.fn() },
    onBack: vi.fn(),
  }) as unknown as SettingsDetailContext

const render = (birthTime: string | null) => {
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(BirthTimeDetail, { ctx: contextWith(birthTime) }),
    )
  })
  return tree!
}

const renderWithContext = (ctx: SettingsDetailContext) => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(BirthTimeDetail, { ctx }))
  })
  return tree
}

const adjustables = (tree: TestRenderer.ReactTestRenderer) =>
  tree.root
    .findAllByType('Text' as never)
    .filter((node) => node.props.accessibilityRole === 'adjustable')

describe('[BirthTimeDetail]', () => {
  it('Given a stored birth time, should offer two adjustables, one per unit, each named', () => {
    const tree = render('06:45')
    const units = adjustables(tree)
    expect(units).toHaveLength(2)
    expect(units.map((node) => node.props.accessibilityLabel)).toEqual([
      'you.birth.time.hour',
      'you.birth.time.minute',
    ])
    expect(units.map((node) => node.props.children)).toEqual(['06', '45'])
  })

  it('Given each unit, should bound it to its own ring rather than a shared one', () => {
    const [hourUnit, minuteUnit] = adjustables(render('06:45'))
    expect(hourUnit!.props.accessibilityValue.max).toBe(23)
    expect(minuteUnit!.props.accessibilityValue.max).toBe(59)
  })

  it('Given no stored birth time, should show placeholders rather than an opaque midnight', () => {
    const tree = render(null)
    expect(adjustables(tree).map((node) => node.props.children)).toEqual(['09', '30'])
    const wrap = tree.root.findByType('AnimatedView' as never)
    const flattened = Object.assign(
      {},
      ...(wrap.props.style as ReadonlyArray<Record<string, unknown>>),
    ) as { opacity?: number }
    expect(flattened.opacity).toBe(opacity.unset)
  })

  it('Given a caption per unit, should name the units above their numerals', () => {
    const tree = render('06:45')
    const captions = tree.root
      .findAllByType('Text' as never)
      .filter((node) => node.props.accessibilityRole !== 'adjustable')
    expect(captions.map((node) => node.props.children)).toEqual([
      'you.birth.time.hour',
      'you.birth.time.minute',
    ])
  })

  it('Given a step on the hour while the minute is unset, should complete the time rather than leave half of it', () => {
    const tree = render(null)
    const arrows = tree.root.findAllByType('Pressable' as never)
    act(() => {
      ;(arrows[1]!.props as { onPressIn: () => void }).onPressIn()
    })
    act(() => {
      ;(arrows[1]!.props as { onPressOut: () => void }).onPressOut()
    })
    expect(adjustables(tree).map((node) => node.props.children)).toEqual(['10', '30'])
  })

  it('Given the clear action, should carry the settings-scoped word rather than reach into onboarding', () => {
    const tree = render('06:45')
    expect(tree.root.findByType('QuietAction' as never).props.label).toBe(
      'you.birth.time.clear',
    )
  })

  it('Given a complete enabled chart, clearing time should quietly explain that astrology is off', async () => {
    const hazeShow = vi.fn()
    const tree = renderWithContext({
      t: (id: string) => id,
      user: {
        astrologyEnabled: true,
        birthDate: '1990-01-01',
        birthTime: '06:45',
        birthPlace: 'Barcelona, Spain',
        birthPlaceLat: 41.38,
        birthPlaceLng: 2.17,
      },
      haze: { show: hazeShow },
      onBack: vi.fn(),
    } as unknown as SettingsDetailContext)

    act(() => {
      tree.root.findByType('QuietAction' as never).props.onPress()
    })
    await act(async () => {
      tree.root.findByType('Button' as never).props.onPress()
      await Promise.resolve()
    })

    expect(mocks.patchMeOptimistic).toHaveBeenCalledWith({ birthTime: null })
    expect(hazeShow).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'you.birth.astrology.incomplete.haze',
        tone: 'acknowledged',
      }),
    )
  })
})

describe('[J.4/J.6] pending time is a draft until final success', () => {
  it.each(['ok', 'queued', 'failed'] as const)('does not show a success haze after an intermediate %s save', async (status) => {
    const onSaved = vi.fn(async () => {})
    const hazeShow = vi.fn()
    const onBack = vi.fn()
    const saved = { birthDate: '1990-01-01', birthTime: '06:45', astrologyEnabled: false }
    mocks.patchMeOptimistic.mockResolvedValueOnce({ status, user: saved } as never)
    let tree!: TestRenderer.ReactTestRenderer
    const ctx = {
      t: (id: string) => id, user: saved, haze: { show: hazeShow }, onBack, onPendingBirthStepSaved: onSaved,
    } as unknown as SettingsDetailContext
    act(() => { tree = TestRenderer.create(createElement(BirthTimeDetail, { ctx, pendingEnable: true })) })
    await act(async () => { await tree.root.findByType('Button' as never).props.onPress(); await Promise.resolve() })
    expect(mocks.patchMeOptimistic).toHaveBeenCalledWith({ birthTime: '06:45', astrologyEnabled: false })
    expect(hazeShow.mock.calls.every(([message]) => message.tone !== 'acknowledged')).toBe(true)
    if (status === 'ok') expect(onSaved).toHaveBeenCalledWith(saved)
    else expect(onSaved).not.toHaveBeenCalled()
    if (status === 'failed') expect(onBack).not.toHaveBeenCalled()
    act(() => tree.unmount())
  })
})


it('continues pending time setup after the auth store updates before persistence resolves', async () => {
  let finish!: (value: { status: 'ok'; user?: SettingsDetailContext['user'] }) => void
  mocks.patchMeOptimistic.mockImplementationOnce(() => new Promise((resolve) => { finish = resolve }))
  const onSaved = vi.fn(async () => {})
  const ctx = { ...contextWith('06:45'), onPendingBirthStepSaved: onSaved }
  const saved = { ...ctx.user!, birthTime: '06:45', astrologyEnabled: false }
  let tree!: TestRenderer.ReactTestRenderer
  act(() => { authStore.setAuthed(ctx.user!); tree = TestRenderer.create(createElement(StoreDetail, { ctx, pendingEnable: true })) })
  act(() => tree.root.findByType('Button' as never).props.onPress())
  act(() => authStore.setAuthed(saved))
  expect(onSaved).not.toHaveBeenCalled()
  await act(async () => { finish({ status: 'ok', user: saved }); await Promise.resolve() })
  expect(onSaved).toHaveBeenCalledExactlyOnceWith(saved)
  act(() => tree.unmount())
})
