import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { sizes } from '@tides/styleguide'

const mocks = vi.hoisted(() => ({
  platform: { OS: 'ios' as 'ios' | 'android' },
  insets: { top: 0, bottom: 0, left: 0, right: 0 },
  reduceMotion: false,
  timings: [] as { to: number; duration: number }[],
  shared: null as { value: unknown } | null,
}))

vi.mock('react-native', () => ({ Platform: mocks.platform }))
vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
  useSharedValue: (value: number) => {
    mocks.shared ??= { value }
    return mocks.shared
  },
  useAnimatedStyle: (build: () => unknown) => build(),
  withTiming: (to: number, config: { duration: number }) => {
    mocks.timings.push({ to, duration: config.duration })
    return to
  },
}))
vi.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => mocks.insets }))
vi.mock('../../../../../common/hooks/use-reduce-motion', () => ({ useReduceMotion: () => mocks.reduceMotion }))

import { useAccessoryLift } from './use-accessory-lift'

type Lift = ReturnType<typeof useAccessoryLift>

const harness = (keyboardHeight: number) => {
  mocks.shared = null
  mocks.timings = []
  let lift!: Lift
  const Probe = (props: { keyboardHeight: number }) => {
    lift = useAccessoryLift({ keyboardHeight: props.keyboardHeight, keyboardMs: 250 })
    return null
  }
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, { keyboardHeight }))
  })
  return {
    current: () => lift,
    keyboard: (height: number) => act(() => renderer.update(createElement(Probe, { keyboardHeight: height }))),
  }
}

describe('[useAccessoryLift]', () => {
  it('Given no keyboard and a flat-edged phone, should rest the bar on the composer floor', () => {
    mocks.insets = { top: 0, bottom: 0, left: 0, right: 0 }

    expect(harness(0).current().lift).toBe(sizes.composer.accessoryRestFloor)
  })

  it('Given no keyboard and a home indicator taller than the floor, should rest above the indicator', () => {
    mocks.insets = { top: 0, bottom: sizes.composer.accessoryRestFloor + 6, left: 0, right: 0 }

    expect(harness(0).current().lift).toBe(sizes.composer.accessoryRestFloor + 6)
  })

  it('Given the keyboard rises, should ride its top edge at the keyboard\'s own pace', () => {
    mocks.insets = { top: 0, bottom: 0, left: 0, right: 0 }
    const lift = harness(0)

    lift.keyboard(336)

    expect(lift.current().lift).toBe(336)
    expect(mocks.timings.at(-1)).toEqual({ to: 336, duration: 250 })
  })

  it('Given reduced motion, should place the bar without a glide', () => {
    mocks.reduceMotion = true
    const lift = harness(0)
    const glidesBefore = mocks.timings.length

    lift.keyboard(336)

    expect(mocks.timings.length).toBe(glidesBefore)
    expect(mocks.shared?.value).toBe(336)
    mocks.reduceMotion = false
  })

  it('Given an iPhone keyboard, should sit on its reported height, which already covers the home indicator', () => {
    mocks.platform.OS = 'ios'
    mocks.insets = { top: 0, bottom: 34, left: 0, right: 0 }
    const lift = harness(0)

    lift.keyboard(336)

    expect(lift.current().lift).toBe(336)
  })

  it.each([24, 48])(
    'Given an Android keyboard over a %d dp navigation inset, should add back the inset its height leaves out',
    (navigationInset) => {
      mocks.platform.OS = 'android'
      mocks.insets = { top: 0, bottom: navigationInset, left: 0, right: 0 }
      const lift = harness(0)

      lift.keyboard(300)

      expect(lift.current().lift).toBe(300 + navigationInset)
      mocks.platform.OS = 'ios'
    },
  )
})
