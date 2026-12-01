import { describe, expect, it, vi } from 'vitest'
import {
  contrastRatio,
  hexToRgb,
  relativeLuminanceOf,
  sourceOverComposite,
} from './srgb-contrast'

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))

const { darkColors, lightColors } = await import('@tides/styleguide')

const parseRgba = (value: string): { rgb: readonly [number, number, number]; alpha: number } => {
  const channels = value.match(/[\d.]+/g)?.map(Number) ?? []
  const [r = 0, g = 0, b = 0, alpha = 1] = channels
  return { rgb: [r, g, b], alpha }
}

const canvas = hexToRgb(darkColors.background.base)

const plate = (() => {
  const { rgb, alpha } = parseRgba(darkColors.surface.card)
  return sourceOverComposite(canvas, rgb, alpha)
})()

const inkContrastOn = (ink: string, background: readonly [number, number, number]): number => {
  const { rgb, alpha } = parseRgba(ink)
  const text = sourceOverComposite(background, rgb, alpha)
  return contrastRatio(relativeLuminanceOf(text), relativeLuminanceOf(background))
}

describe('[ink-v9-contrast]', () => {
  it('Given the dark theme, should hold the v9 ink alphas', () => {
    expect(parseRgba(darkColors.text.secondary).alpha).toBe(0.74)
    expect(parseRgba(darkColors.text.tertiary).alpha).toBe(0.58)
    expect(parseRgba(darkColors.text.tertiaryOnSurface).alpha).toBe(0.66)
  })

  it('Given secondary ink on the canvas, should clear 8.5:1 (spec 8.6)', () => {
    expect(inkContrastOn(darkColors.text.secondary, canvas)).toBeGreaterThanOrEqual(8.5)
  })

  it('Given tertiary ink on the canvas, should clear 5.6:1 (spec 5.7)', () => {
    expect(inkContrastOn(darkColors.text.tertiary, canvas)).toBeGreaterThanOrEqual(5.6)
  })

  it('Given tertiary-on-surface ink on the composited plate, should clear 6.3:1 (spec 6.6)', () => {
    expect(inkContrastOn(darkColors.text.tertiaryOnSurface, plate)).toBeGreaterThanOrEqual(6.3)
  })

  it('Given the light theme, should keep its ink alphas unchanged', () => {
    expect(lightColors.text.secondary).toBe('#5B554E')
    expect(lightColors.text.tertiary).toBe('#5B554E')
    expect(lightColors.text.tertiaryOnSurface).toBe('#5B554E')
  })

  it('Given the dark theme, should define the button surfaces with the v9 values', () => {
    expect(darkColors.surface.button).toBe('rgba(236,232,223,0.12)')
    expect(darkColors.surface.buttonEdge).toBe('rgba(236,232,223,0.14)')
    expect(darkColors.surface.buttonOnImage).toBe('rgba(15,21,25,0.56)')
  })

  it('Given the light theme, should define the button surfaces with no edge', () => {
    expect(lightColors.surface.button).toBe('rgba(51,44,36,0.07)')
    expect(parseRgba(lightColors.surface.buttonEdge).alpha).toBe(0)
    expect(lightColors.surface.buttonOnImage).toBe('rgba(15,21,25,0.56)')
  })

  it.each([
    ['dark', darkColors],
    ['light', lightColors],
  ] as const)('Given the %s theme, should keep on-image ink light and above 4.5:1 on the plate over a mid-dark image', (_scheme, colors) => {
    const backdrop = hexToRgb('#6b6b6b')
    const { rgb, alpha } = parseRgba(colors.surface.buttonOnImage)
    const onImagePlate = sourceOverComposite(backdrop, rgb, alpha)

    expect(colors.text.onImage).toBe(darkColors.text.primary)
    expect(
      contrastRatio(
        relativeLuminanceOf(hexToRgb(colors.text.onImage)),
        relativeLuminanceOf(onImagePlate),
      ),
    ).toBeGreaterThanOrEqual(4.5)
  })
})
