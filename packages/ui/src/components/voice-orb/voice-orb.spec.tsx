import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { natalWheelBy, palettes, sizes, TIDE_LINES, voiceMotion, type ThemeScheme } from '@tides/styleguide'

const mocks = vi.hoisted(() => ({
  reduceMotion: false,
  setActive: [] as boolean[],
  haptic: vi.fn(),
}))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: primitive('View'),
    StyleSheet: { create: (styles: unknown) => styles },
  }
})

vi.mock('react-native-svg', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: primitive('Svg'),
    Svg: primitive('Svg'),
    G: primitive('G'),
    Path: primitive('Path'),
    Circle: primitive('Circle'),
    Defs: primitive('Defs'),
    RadialGradient: primitive('RadialGradient'),
    Stop: primitive('Stop'),
  }
})

vi.mock('react-native-reanimated', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: { View: primitive('AnimatedView'), createAnimatedComponent: (component: unknown) => component },
    Easing: { bezier: () => (progress: number) => progress },
    useSharedValue: (initial: number) => ({ value: initial }),
    useAnimatedProps: (build: () => unknown) => build(),
    useAnimatedStyle: (build: () => unknown) => build(),
    useFrameCallback: () => ({ setActive: (active: boolean) => mocks.setActive.push(active) }),
    withTiming: (to: number) => to,
    interpolateColor: (value: number, _input: number[], output: string[]) => output[Math.round(value)],
  }
})

vi.mock('expo-haptics', () => ({
  impactAsync: mocks.haptic,
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('../pressable', () => ({
  Pressable: (props: Record<string, unknown>) =>
    createElement('Pressable', props, (props as { children?: unknown }).children as never),
}))

vi.mock('../../hooks/use-reduce-motion', () => ({ useReduceMotion: () => mocks.reduceMotion }))

import { ThemeProvider } from '../../theme'
import { VoiceOrb, type VoiceOrbPhase } from './index'

const render = (scheme: ThemeScheme, phase: VoiceOrbPhase, onPress: () => void = () => {}) => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(ThemeProvider, {
        scheme,
        children: createElement(VoiceOrb, {
          phase,
          level: { value: 0 } as never,
          onPress,
          accessibilityLabel: 'Start speaking',
        }),
      }),
    )
  })
  return renderer!.root
}

const discFill = (root: TestRenderer.ReactTestInstance): unknown =>
  (root.findAll((node) => (node.type as unknown) === 'Circle' && node.props.animatedProps !== undefined)[0]?.props.animatedProps as { fill: string }).fill

describe('[VoiceOrb]', () => {
  beforeEach(() => {
    mocks.reduceMotion = false
    mocks.setActive.length = 0
    mocks.haptic.mockReset()
  })

  describe.each(['dark', 'light'] as const)('in %s', (scheme) => {
    const sage = palettes[scheme].sage

    it.each([
      ['disabled', sage.soft],
      ['idle', sage.emph],
      ['listening', sage.emph],
      ['writing', sage.sending],
    ] as const)('Given the %s phase, should tint the disc with the sage ladder rung for it', (phase, expected) => {
      expect(discFill(render(scheme, phase))).toBe(expected)
    })

    it('Given any phase, should never tint the disc with the press rung', () => {
      for (const phase of ['disabled', 'idle', 'listening', 'writing'] as const) {
        expect(discFill(render(scheme, phase))).not.toBe(sage.press)
      }
    })
  })

  it('Given reduced motion and listening, should keep the frame loop running so the light can answer the voice, and draw the mark paths themselves', () => {
    mocks.reduceMotion = true
    const root = render('dark', 'listening')

    expect(mocks.setActive).toContain(true)
    const paths = root.findAll((node) => (node.type as unknown) === 'Path').map((node) => node.props.d)
    expect(paths).toEqual(TIDE_LINES.map((line) => line.d))
  })

  it('Given reduced motion, should keep the halo and the body at scale 1 while the halo still carries opacity', () => {
    mocks.reduceMotion = true
    const root = render('dark', 'listening')
    const [halo, body] = root.findAll((node) => (node.type as unknown) === 'AnimatedView')

    expect(halo?.props.style).toContainEqual({ opacity: voiceMotion.haloMin, transform: [{ scale: 1 }] })
    expect(body?.props.style).toContainEqual({ transform: [{ scale: 1 }] })
  })

  it('Given motion allowed and the orb at rest, should draw the body at scale 1 and reserve a fixed box around the orb', () => {
    const root = render('dark', 'idle')
    const [, body] = root.findAll((node) => (node.type as unknown) === 'AnimatedView')
    const box = root.findAll((node) => (node.type as unknown) === 'View')[0]

    expect(body?.props.style).toContainEqual({ transform: [{ scale: 1 }] })
    expect(box?.props.style).toContainEqual({ width: sizes.voice.orbBox, height: sizes.voice.orbBox })
  })

  it('Given the lines at rest, should draw each at its rest ink so ready to listening never pops', () => {
    const root = render('dark', 'idle')
    const inks = root
      .findAll((node) => (node.type as unknown) === 'Path')
      .map((node) => (node.props.animatedProps as { strokeOpacity: number; d: string }).strokeOpacity)

    expect(inks).toEqual(TIDE_LINES.map((line) => natalWheelBy.dark.ink[line.ink]))
  })

  it('Given motion allowed and listening, should start the frame loop', () => {
    render('dark', 'listening')
    expect(mocks.setActive).toContain(true)
  })

  it('Given motion allowed and idle, should not start the frame loop', () => {
    render('dark', 'idle')
    expect(mocks.setActive).not.toContain(true)
  })

  it('Given idle, should show the four dots and the lines as animated paths', () => {
    const root = render('dark', 'idle')

    expect(root.findAll((node) => (node.type as unknown) === 'Path')).toHaveLength(4)
    expect(root.findAll((node) => (node.type as unknown) === 'Circle' && node.props.r !== undefined && node.props.fill !== 'none')).not.toHaveLength(0)
  })

  it.each([
    ['idle', false, false],
    ['listening', false, false],
    ['writing', true, true],
    ['disabled', true, false],
  ] as const)('Given the %s phase, should be pressable only when idle or listening and busy only while writing', (phase, disabled, busy) => {
    const root = render('dark', phase)
    const button = root.findByType('Pressable' as never)

    expect(button.props.disabled).toBe(disabled)
    expect(button.props.accessibilityState.busy).toBe(busy)
    expect(button.props.accessibilityRole).toBe('button')
    expect(button.props.accessibilityLabel).toBe('Start speaking')
  })

  it('Given a tap, should pair one Light haptic with the press', () => {
    const onPress = vi.fn()
    const root = render('dark', 'idle', onPress)
    act(() => root.findByType('Pressable' as never).props.onPress())

    expect(onPress).toHaveBeenCalledTimes(1)
    expect(mocks.haptic).toHaveBeenCalledWith('light')
  })
})
