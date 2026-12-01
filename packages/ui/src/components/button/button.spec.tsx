import { describe, expect, it, vi, beforeEach } from 'vitest'
import { createElement, useRef, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { colors, duration, easing, pressScale, radius, sizes, spacing, typography } from '@tides/styleguide'

const mocks = vi.hoisted(() => ({
  impactAsync: vi.fn(() => Promise.resolve()),
  withTiming: vi.fn((toValue: number, _config?: unknown) => toValue),
  reduceMotion: false,
}))

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: mockPrimitive('View'),
    Text: mockPrimitive('Text'),
    Pressable: mockPrimitive('Pressable'),
    StyleSheet: { create: (styles: unknown) => styles },
  }
})

type Driven = { value: number }

vi.mock('react-native-reanimated', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: {
      View: mockPrimitive('AnimatedView'),
      createAnimatedComponent: () => mockPrimitive('AnimatedPressable'),
    },
    useAnimatedStyle: (fn: () => unknown) => fn(),
    useSharedValue: (initial: number) => {
      const ref = useRef<Driven | null>(null)
      if (!ref.current) ref.current = { value: initial }
      return ref.current
    },
    withTiming: mocks.withTiming,
    interpolateColor: (value: number, _input: number[], output: string[]) =>
      value >= 1 ? output[1] : output[0],
    Easing: { bezier: () => (t: number) => t, inOut: () => (t: number) => t, sin: (t: number) => t },
    cancelAnimation: () => {},
  }
})

vi.mock('expo-haptics', () => ({
  impactAsync: mocks.impactAsync,
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('./hooks/use-breathing-dot', () => ({
  useBreathingDot: () => ({ opacity: 1 }),
}))

vi.mock('../../hooks/use-reduce-motion', () => ({
  useReduceMotion: () => mocks.reduceMotion,
}))

import { Button } from './button'
import { ButtonPairContext } from './button-pair.context'
import { buttonShell } from './button-shell'

type Props = Parameters<typeof Button>[0]

const render = (props: Partial<Props> = {}, wrap: (node: ReactNode) => ReactNode = (node) => node) => {
  let tree: TestRenderer.ReactTestRenderer | null = null
  let current = props
  const element = () => wrap(createElement(Button, { label: 'label', onPress: () => {}, ...current }))
  act(() => {
    tree = TestRenderer.create(element() as never)
  })
  const renderer = tree as unknown as TestRenderer.ReactTestRenderer
  return {
    pressable: () => renderer.root.findByType('AnimatedPressable' as unknown as React.ComponentType),
    rerender: (next: Partial<Props> = current) => {
      current = next
      act(() => {
        renderer.update(element() as never)
      })
    },
    renderer,
  }
}

const crossfadeCalls = () =>
  mocks.withTiming.mock.calls.filter(
    ([, config]) => (config as { duration?: number } | undefined)?.duration === duration.gentle,
  )

const flatStyle = (style: unknown): Record<string, unknown> =>
  Object.assign({}, ...(Array.isArray(style) ? style : [style]).filter(Boolean)) as Record<string, unknown>

const fillOf = (pressable: TestRenderer.ReactTestInstance) => flatStyle(pressable.props.style).backgroundColor

const labelOf = (pressable: TestRenderer.ReactTestInstance) =>
  pressable.findByType('Text' as unknown as React.ComponentType)

const press = (api: ReturnType<typeof render>) => {
  act(() => {
    api.pressable().props.onPressIn()
  })
  api.rerender()
}

describe('[Button]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.reduceMotion = false
  })

  describe('rest', () => {
    it('Given no variant, should rest on the sage ladder with primary ink', () => {
      const { pressable } = render()

      expect(fillOf(pressable())).toBe(colors.sage.emph)
      expect(flatStyle(labelOf(pressable()).props.style).color).toBe(colors.text.primary)
    })

    it('Given the secondary variant, should rest on the button surface and keep primary ink', () => {
      const { pressable } = render({ variant: 'secondary' })

      expect(fillOf(pressable())).toBe(colors.surface.button)
      expect(flatStyle(labelOf(pressable()).props.style).color).toBe(colors.text.primary)
    })

    it('Given the secondary variant, should never draw a border', () => {
      const style = flatStyle(render({ variant: 'secondary' }).pressable().props.style)

      expect(style.borderWidth).toBeUndefined()
      expect(style.borderColor).toBeUndefined()
    })
  })

  describe('pressed', () => {
    it('Given the primary variant is pressed, should rise to the press sage and breathe to the press scale', () => {
      const api = render()

      press(api)

      expect(fillOf(api.pressable())).toBe(colors.sage.press)
      expect(mocks.withTiming).toHaveBeenCalledWith(pressScale.default, { duration: duration.fast, easing: easing.gentle })
    })

    it('Given the secondary variant is pressed, should deepen to the quiet press wash', () => {
      const api = render({ variant: 'secondary' })

      press(api)

      expect(fillOf(api.pressable())).toBe(colors.material.quietWashPress)
    })

    it('Given a press, should fire the light haptic once and the action once', () => {
      const onPress = vi.fn()
      const { pressable } = render({ onPress })

      act(() => {
        pressable().props.onPress()
      })

      expect(mocks.impactAsync).toHaveBeenCalledWith('light')
      expect(onPress).toHaveBeenCalledTimes(1)
    })

    it('Given reduced motion, should change the fill at once and skip the scale', () => {
      mocks.reduceMotion = true
      const api = render()

      press(api)

      expect(fillOf(api.pressable())).toBe(colors.sage.press)
      expect(flatStyle(api.pressable().props.style).transform).toEqual([{ scale: 1 }])
      expect(mocks.withTiming).not.toHaveBeenCalled()
    })
  })

  describe('sending', () => {
    it('Given the primary variant is loading, should rise to the in-flight sage and show the dot before the label', () => {
      const { pressable, rerender } = render({ loading: true })
      rerender()
      const kinds = pressable()
        .findAll((node) => typeof node.type === 'string')
        .map((node) => String(node.type))

      expect(fillOf(pressable())).toBe(colors.sage.sending)
      expect(kinds.indexOf('AnimatedView')).toBeLessThan(kinds.indexOf('Text'))
    })

    it('Given the secondary variant is loading, should crossfade to the in-flight sage on the gentle curve', () => {
      const { pressable, rerender } = render({ variant: 'secondary' })

      rerender({ variant: 'secondary', loading: true })
      rerender()

      expect(crossfadeCalls()).toEqual([[1, { duration: duration.gentle, easing: easing.gentle }]])
      expect(fillOf(pressable())).toBe(colors.sage.sending)
    })

    it('Given loading, should say busy and ignore presses', () => {
      const onPress = vi.fn()
      const { pressable } = render({ loading: true, onPress })

      act(() => {
        pressable().props.onPress()
      })

      expect(pressable().props.accessibilityState).toMatchObject({ busy: true, disabled: true })
      expect(pressable().props.disabled).toBe(true)
      expect(onPress).not.toHaveBeenCalled()
      expect(mocks.impactAsync).not.toHaveBeenCalled()
    })
  })

  describe('disabled', () => {
    it('Given the primary variant is disabled, should recede to the soft sage with tertiary ink', () => {
      const { pressable } = render({ disabled: true })

      expect(fillOf(pressable())).toBe(colors.sage.soft)
      expect(flatStyle(labelOf(pressable()).props.style).color).toBe(colors.text.tertiary)
    })

    it('Given the secondary variant is disabled, should recede to the ink wash with tertiary ink', () => {
      const { pressable } = render({ variant: 'secondary', disabled: true })

      expect(fillOf(pressable())).toBe(colors.ink.wash)
      expect(flatStyle(labelOf(pressable()).props.style).color).toBe(colors.text.tertiary)
    })

    it('Given disabled, should give no haptic and no action, and say it is disabled', () => {
      const onPress = vi.fn()
      const api = render({ disabled: true, onPress })

      act(() => {
        api.pressable().props.onPressIn()
        api.pressable().props.onPress()
      })

      expect(mocks.impactAsync).not.toHaveBeenCalled()
      expect(onPress).not.toHaveBeenCalled()
      expect(mocks.withTiming).not.toHaveBeenCalledWith(pressScale.default, expect.anything())
      expect(api.pressable().props.accessibilityState).toMatchObject({ disabled: true })
    })
  })

  describe('selected', () => {
    it('Given a secondary button becomes selected, should crossfade to the primary rest over the gentle duration', () => {
      const { pressable, rerender } = render({ variant: 'secondary' })

      rerender({ variant: 'secondary', selected: true })
      rerender()

      expect(crossfadeCalls()).toEqual([[1, { duration: duration.gentle, easing: easing.gentle }]])
      expect(fillOf(pressable())).toBe(colors.sage.emph)
      expect(flatStyle(labelOf(pressable()).props.style).color).toBe(colors.text.primary)
    })

    it('Given selected, should say so to assistive tech, and given no selected, should say nothing about it', () => {
      expect(render({ selected: true }).pressable().props.accessibilityState).toMatchObject({ selected: true })
      expect(render().pressable().props.accessibilityState).not.toHaveProperty('selected')
    })

    it('Given the variant falls back to secondary, should crossfade the other way on the same curve', () => {
      const { pressable, rerender } = render({ variant: 'primary' })

      rerender({ variant: 'secondary' })
      rerender()

      expect(crossfadeCalls()).toEqual([[0, { duration: duration.gentle, easing: easing.gentle }]])
      expect(fillOf(pressable())).toBe(colors.surface.button)
    })

    it('Given a first render in either variant, should paint its ladder at once with no crossfade', () => {
      render({ variant: 'secondary' })
      render({ variant: 'primary' })

      expect(crossfadeCalls()).toEqual([])
    })

    it('Given reduced motion, should change ladders at once without a crossfade', () => {
      mocks.reduceMotion = true
      const { pressable, rerender } = render({ variant: 'secondary' })

      rerender({ variant: 'primary' })
      rerender()

      expect(crossfadeCalls()).toEqual([])
      expect(fillOf(pressable())).toBe(colors.sage.emph)
    })
  })

  describe('keyboard focus', () => {
    it('Given keyboard focus, should draw a sage ink ring outside the shell, and given blur, should remove it', () => {
      const api = render()
      const ringCount = () =>
        api.renderer.root.findAll((node) => node.props.pointerEvents === 'none').length

      expect(ringCount()).toBe(0)

      act(() => {
        api.pressable().props.onFocus()
      })
      const ring = api.renderer.root.findAll((node) => node.props.pointerEvents === 'none')[0]!
      const outset = sizes.button.focusRingGap + sizes.button.focusRingWidth

      expect(flatStyle(ring.props.style)).toMatchObject({
        borderColor: colors.sage.ink,
        borderWidth: sizes.button.focusRingWidth,
        borderRadius: radius.xl + outset,
        top: -outset,
      })
      expect(fillOf(api.pressable())).toBe(colors.sage.emph)

      act(() => {
        api.pressable().props.onBlur()
      })

      expect(ringCount()).toBe(0)
    })
  })

  describe('geometry', () => {
    it('Given no size, should use the shared shell and the rounded-rectangle radius rather than a pill', () => {
      const style = flatStyle(render().pressable().props.style)

      expect(style.minHeight).toBe(buttonShell.minHeight)
      expect(style.paddingVertical).toBe(buttonShell.paddingVertical)
      expect(style.paddingHorizontal).toBe(buttonShell.paddingHorizontal)
      expect(style.borderRadius).toBe(radius.xl)
      expect(style.borderRadius).not.toBe(radius.full)
    })

    it('Given the compact size, should take the compact height with no vertical padding', () => {
      const compact = flatStyle(render({ size: 'compact' }).pressable().props.style)

      expect(compact.height).toBe(sizes.button.compactHeight)
      expect(compact.minHeight).toBe(sizes.button.compactHeight)
      expect(compact.paddingVertical).toBe(0)
      expect(compact.paddingHorizontal).toBe(spacing[4])
      expect(compact.borderRadius).toBe(radius.xl)
    })

    it('Given either variant, should keep the same button geometry', () => {
      const primary = flatStyle(render().pressable().props.style)
      const secondary = flatStyle(render({ variant: 'secondary' }).pressable().props.style)

      expect(secondary.minHeight).toBe(primary.minHeight)
      expect(secondary.paddingHorizontal).toBe(primary.paddingHorizontal)
      expect(secondary.borderRadius).toBe(primary.borderRadius)
    })

    it('Given the label, should speak in the action token, capped, fitted down to the label floor', () => {
      const text = labelOf(render().pressable())

      expect(flatStyle(text.props.style).fontFamily).toBe(typography.action.fontFamily)
      expect(text.props.maxFontSizeMultiplier).toBe(sizes.button.labelFontScaleCeiling)
      expect(text.props.adjustsFontSizeToFit).toBe(true)
      expect(text.props.minimumFontScale).toBe(sizes.button.minLabelFontSize / typography.action.fontSize)
    })

    it('Given the compact size, should keep the label on one line', () => {
      expect(labelOf(render({ size: 'compact' }).pressable()).props.numberOfLines).toBe(1)
    })
  })

  describe('pair context', () => {
    const measure = { minHeight: 64, paddingVertical: 14, lineAllowance: 2 }
    const inPair = (node: ReactNode) => createElement(ButtonPairContext.Provider, { value: measure }, node)

    it('Given a pair, should take its height and padding and let the label wrap to the line allowance', () => {
      const { pressable } = render({}, inPair)
      const style = flatStyle(pressable().props.style)

      expect(style.minHeight).toBe(64)
      expect(style.paddingVertical).toBe(14)
      expect(labelOf(pressable()).props.numberOfLines).toBe(2)
    })

    it('Given no pair, should leave the label lines unbounded', () => {
      expect(labelOf(render().pressable()).props.numberOfLines).toBeUndefined()
    })
  })

  describe('content and accessibility', () => {
    it('Given a spoken hint, should hand it to the pressable; given none, should add none', () => {
      expect(render({ accessibilityHint: 'closes' }).pressable().props.accessibilityHint).toBe('closes')
      expect(render().pressable().props.accessibilityHint).toBeUndefined()
    })

    it('Given no accessibility label, should speak the label, and given a testID, should hand it on', () => {
      const { pressable } = render({ testID: 'save' })

      expect(pressable().props.accessibilityLabel).toBe('label')
      expect(pressable().props.testID).toBe('save')
    })

    it('Given a leading glyph and a trailing glyph, should draw them around the label', () => {
      const lead = createElement('LeadGlyph', {}) as ReactNode
      const trail = createElement('TrailGlyph', {}) as ReactNode
      const { pressable } = render({ leadingGlyph: lead, trailingGlyph: trail })
      const kinds = pressable()
        .findAll((node) => typeof node.type === 'string')
        .map((node) => String(node.type))

      expect(kinds.indexOf('LeadGlyph')).toBeLessThan(kinds.indexOf('Text'))
      expect(kinds.indexOf('Text')).toBeLessThan(kinds.indexOf('TrailGlyph'))
    })
  })
})
