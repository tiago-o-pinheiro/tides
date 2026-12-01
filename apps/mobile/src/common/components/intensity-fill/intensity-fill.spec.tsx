import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const haptics = vi.hoisted(() => ({ impactAsync: vi.fn(async () => {}) }))

vi.mock('react-native', () => ({
  View: 'View',
  Text: 'Text',
  Pressable: 'NativePressable',
  StyleSheet: {
    create: <T,>(styles: T) => styles,
    flatten: (style: unknown): Record<string, unknown> =>
      Array.isArray(style) ? Object.assign({}, ...style.flat(Infinity)) : ((style ?? {}) as Record<string, unknown>),
  },
}))

vi.mock('react-native-reanimated', () => ({
  default: { createAnimatedComponent: () => 'AnimatedSvgNode' },
  useAnimatedProps: () => ({}),
  useSharedValue: <T,>(value: T) => ({ value }),
  withTiming: <T,>(value: T) => value,
  Easing: { bezier: () => (progress: number) => progress },
}))

vi.mock('react-native-svg', () => ({
  default: 'Svg',
  Circle: 'Circle',
  G: 'G',
  Line: 'Line',
  Path: 'Path',
  Rect: 'Rect',
}))

vi.mock('expo-haptics', () => ({
  impactAsync: haptics.impactAsync,
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('../../hooks/use-capped-line-height', () => ({
  useCappedLineHeight: (lineHeight: number) => lineHeight,
}))

import { StyleSheet } from 'react-native'
import { opacity, palettes, sizes, typography } from '@tides/styleguide'
import { alpha } from '@tides/utils'
import { IntensityFill } from './intensity-fill'
import { stopTargetsFor, tickCentersFor } from './hooks/use-stop-targets'

const LABELS = ['barely', 'a little', 'somewhat', 'a lot', 'very much']
const SVG_ONLY = new Set(['Svg', 'Circle', 'G', 'Line', 'Path', 'Rect', 'AnimatedSvgNode'])
const dark = palettes.dark

beforeEach(() => {
  haptics.impactAsync.mockClear()
})

const render = (onChange: (value: number) => void = () => {}, value = 2) => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(IntensityFill, { value, onChange, labels: LABELS, accessibilityLabel: 'How strong is it?' }),
    )
  })
  return renderer
}

const layOutWave = (root: TestRenderer.ReactTestInstance, width: number) => {
  const wave = root.find((node) => node.type === ('View' as never) && typeof node.props.onLayout === 'function')
  act(() => {
    ;(wave.props.onLayout as (event: unknown) => void)({
      nativeEvent: { layout: { x: 0, y: 0, width, height: 110 } },
    })
  })
}

const radiosOf = (root: TestRenderer.ReactTestInstance) =>
  root.findAll((node) => node.type === ('NativePressable' as never))

const wordBoxesOf = (root: TestRenderer.ReactTestInstance) =>
  root
    .findAll((node) => node.type === ('Text' as never))
    .map((text) => StyleSheet.flatten(text.parent!.props.style) as { left: number; width: number })

describe('[IntensityFill]', () => {
  it('Given the scale, should be one radio group named by the question', () => {
    const group = render().root.find((node) => node.props.accessibilityRole === 'radiogroup')

    expect(group.props.accessibilityLabel).toBe('How strong is it?')
    expect(StyleSheet.flatten(group.props.style)).toMatchObject({
      position: 'relative',
      maxWidth: sizes.intensity.maxWidth,
    })
  })

  it.each([312, 360])('Given a wave %d wide, should centre every word on its tick', (width) => {
    const { root } = render()
    layOutWave(root, width)
    const centers = tickCentersFor(width, LABELS.length)

    wordBoxesOf(root).forEach((box, index) => {
      expect(Math.abs(box.left + box.width / 2 - centers[index]!)).toBeLessThanOrEqual(1)
    })
  })

  it('Given a new word chosen, should move no other word', () => {
    const renderer = render(() => {}, 2)
    layOutWave(renderer.root, 360)
    const before = wordBoxesOf(renderer.root)

    act(() => {
      renderer.update(
        createElement(IntensityFill, { value: 4, onChange: () => {}, labels: LABELS, accessibilityLabel: 'How strong is it?' }),
      )
    })

    expect(wordBoxesOf(renderer.root)).toEqual(before)
  })

  it('Given the words, should set the resting ones small in tertiary and the chosen one larger in ink, held at the instrument ceiling on one line', () => {
    const { root } = render()
    layOutWave(root, 360)
    const words = root.findAll((node) => node.type === ('Text' as never))

    words.forEach((word, index) => {
      const style = StyleSheet.flatten(word.props.style)
      expect(word.props.numberOfLines).toBe(1)
      expect(word.props.maxFontSizeMultiplier).toBe(sizes.fontScaleCeiling.instrument)
      if (index === 2) {
        expect(style).toMatchObject({ ...typography.journeyMoodWord, color: dark.text.primary })
      } else {
        expect(style).toMatchObject({ ...typography.intensityLabel, color: dark.text.tertiary })
      }
    })
  })

  it('Given the words, should hide them from the screen reader, which hears the radios', () => {
    const { root } = render()
    layOutWave(root, 360)
    const row = root.findAll((node) => node.type === ('Text' as never))[0]!.parent!.parent!

    expect(row.props.accessibilityElementsHidden).toBe(true)
    expect(row.props.importantForAccessibility).toBe('no-hide-descendants')
    expect(row.props.pointerEvents).toBe('none')
  })

  it('Given the wave laid out, should put five radios left to right over the whole scale, the chosen one checked', () => {
    const { root } = render()
    layOutWave(root, 360)
    const radios = radiosOf(root)
    const targets = stopTargetsFor(360, LABELS.length)

    expect(radios).toHaveLength(LABELS.length)
    radios.forEach((radio, index) => {
      expect(radio.props.accessibilityRole).toBe('radio')
      expect(radio.props.accessibilityLabel).toBe(LABELS[index])
      expect(radio.props.accessibilityState).toEqual({ checked: index === 2 })
      expect(StyleSheet.flatten(radio.props.style)).toMatchObject({
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: targets[index]!.left,
        width: targets[index]!.width,
      })
      expect(targets[index]!.width).toBeGreaterThanOrEqual(sizes.touchTarget.min)
    })
  })

  it('Given another word chosen, should give one light haptic and then the new stop', () => {
    const onChange = vi.fn()
    const { root } = render(onChange)
    layOutWave(root, 360)

    act(() => {
      ;(radiosOf(root)[4]!.props.onPress as () => void)()
    })

    expect(haptics.impactAsync).toHaveBeenCalledOnce()
    expect(haptics.impactAsync).toHaveBeenCalledWith('light')
    expect(onChange).toHaveBeenCalledWith(4)
  })

  it('Given the chosen word tapped again, should do nothing', () => {
    const onChange = vi.fn()
    const { root } = render(onChange)
    layOutWave(root, 360)

    act(() => {
      ;(radiosOf(root)[2]!.props.onPress as () => void)()
    })

    expect(haptics.impactAsync).not.toHaveBeenCalled()
    expect(onChange).not.toHaveBeenCalled()
  })

  it('Given Dark, should draw the resting ticks and the baseline at their opacity tokens', () => {
    const { root } = render()
    const strokes = root.findAll((node) => node.type === ('Line' as never)).map((line) => line.props.stroke)

    expect(strokes[0]).toBe(alpha(dark.text.primary, opacity.intensityBaseline))
    expect(strokes[1]).toBe(alpha(dark.text.primary, opacity.intensityTick))
    expect(strokes[3]).toBe(dark.text.primary)
  })

  it('Given the wave, should leave no press handler on an SVG shape, which Fabric measures at zero size', () => {
    const { root } = render()

    const svgHandlers = root.findAll(
      (node) =>
        typeof node.type === 'string' && SVG_ONLY.has(node.type) && typeof node.props.onPress === 'function',
    )
    expect(svgHandlers).toHaveLength(0)
  })
})
