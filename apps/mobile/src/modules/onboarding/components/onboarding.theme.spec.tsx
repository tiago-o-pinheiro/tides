import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { describe, expect, it, vi } from 'vitest'
import { palettes, type ThemeScheme } from '@tides/styleguide'
import { ThemeProvider } from '@tides/ui/theme'
import { useOnbTheme, type OnbMode, type OnbTheme } from './onboarding.theme'

vi.mock('react-native-reanimated', () => ({
  default: {},
  Easing: { bezier: () => (t: number) => t },
}))

const themeFor = (scheme: ThemeScheme, mode: OnbMode = 'dark'): OnbTheme => {
  let captured: OnbTheme | undefined
  const Probe = () => {
    captured = useOnbTheme(mode)
    return null
  }
  act(() => {
    TestRenderer.create(createElement(ThemeProvider, { scheme, children: createElement(Probe) }))
  })
  return captured!
}

describe('[useOnbTheme]', () => {
  it('Given the dark scheme, should ink every field placeholder in the tertiary rung the composer already uses', () => {
    const th = themeFor('dark')

    expect(th.placeholder).toBe(palettes.dark.text.tertiary)
    expect(th.placeholder).not.toBe(palettes.dark.text.placeholder)
  })

  it('Given the dark scheme, should keep entered text and its placeholder in distinct inks', () => {
    const th = themeFor('dark')

    expect(th.ink).toBe(palettes.dark.text.primary)
    expect(th.placeholder).not.toBe(th.ink)
  })

  it('Given the light scheme, should leave the light placeholder exactly where it was', () => {
    expect(themeFor('light').placeholder).toBe(palettes.light.onboardingLight.placeholder)
    expect(themeFor('dark', 'light').placeholder).toBe(palettes.light.onboardingLight.placeholder)
  })
})
