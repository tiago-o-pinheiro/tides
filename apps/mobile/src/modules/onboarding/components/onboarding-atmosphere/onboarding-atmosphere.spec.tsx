import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const { stub, sky } = vi.hoisted(() => ({
  stub:
    (name: string) =>
    (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: ReactNode }).children),
  sky: { timeOfDay: 'night' as 'morning' | 'noon' | 'evening' | 'night' },
}))

vi.mock('react-native', () => ({
  View: stub('View'),
  StyleSheet: { create: (s: unknown) => s, absoluteFill: {}, absoluteFillObject: {} },
}))

vi.mock('expo-linear-gradient', () => ({ LinearGradient: stub('LinearGradient') }))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

vi.mock('../../../../core/app/hooks/use-time-of-day-refresh', () => ({
  useTimeOfDayRefresh: () => sky.timeOfDay,
}))

import { palettes } from '@tides/styleguide'
import { ThemeProvider } from '@tides/ui/theme'
import { OnboardingAtmosphere } from './onboarding-atmosphere'

const gradientFor = (scheme: 'dark' | 'light', mode: 'dark' | 'light' = 'dark') => {
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(ThemeProvider, { scheme, children: createElement(OnboardingAtmosphere, { mode }) }),
    )
  })
  return tree!.root.findByType('LinearGradient' as never).props as {
    colors: ReadonlyArray<string>
    locations: ReadonlyArray<number>
  }
}

describe('[OnboardingAtmosphere]', () => {
  it.each(['morning', 'noon', 'evening', 'night'] as const)(
    'Given the %s hour in Dark, should paint the field she is under with the stops Today uses',
    (timeOfDay) => {
      sky.timeOfDay = timeOfDay
      const gradient = gradientFor('dark')
      const field = palettes.dark.atmosphere[timeOfDay]

      expect(gradient.colors).toEqual([field.a, field.b, palettes.dark.background.base])
      expect(gradient.locations).toEqual([0, 0.6, 1])
    },
  )

  it('Given the night in Dark, should paint no evening brown', () => {
    sky.timeOfDay = 'night'

    expect(gradientFor('dark').colors).not.toContain(palettes.dark.atmosphere.evening.a)
  })

  it('Given Light, should keep the onboarding canvas gradient whatever the hour', () => {
    sky.timeOfDay = 'night'
    const gradient = gradientFor('light')

    expect(gradient.colors).toEqual([
      palettes.light.onboardingLight.canvasGradient,
      palettes.light.onboardingLight.canvas,
    ])
    expect(gradient.locations).toEqual([0, 0.65])
  })
})
