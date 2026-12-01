import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { MoonDial } from './moon-dial'

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: mockPrimitive('View'),
    StyleSheet: { create: (styles: unknown) => styles },
    useWindowDimensions: () => ({ width: 390, height: 844 }),
  }
})

vi.mock('react-native-reanimated', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  const chainable = {
    duration: () => chainable,
    easing: () => chainable,
    reduceMotion: () => chainable,
    delay: () => chainable,
  }
  return {
    default: { View: mockPrimitive('AnimatedView') },
    useAnimatedStyle: (fn: () => unknown) => fn(),
    useDerivedValue: (fn: () => unknown) => ({ value: fn() }),
    useReducedMotion: () => false,
    FadeOut: chainable,
    FadeIn: chainable,
    useSharedValue: (initial: unknown) => ({ value: initial }),
    withTiming: (target: unknown) => target,
    runOnJS: (fn: (...args: never[]) => unknown) => fn,
    ReduceMotion: { Never: 'never' },
    Easing: { bezier: () => (t: number) => t },
  }
})

vi.mock('expo-haptics', () => ({
  impactAsync: () => Promise.resolve(),
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('react-native-gesture-handler', () => {
  const tap: Record<string, unknown> = {}
  tap.onBegin = (handler: () => void) => {
    mocks.tapBegin = handler
    return tap
  }
  tap.onFinalize = (handler: (event: unknown, success: boolean) => void) => {
    mocks.tapFinalize = handler
    return tap
  }
  return {
    Gesture: { Tap: () => tap },
    GestureDetector: (props: { children: unknown; gesture: unknown }) => {
      mocks.detectorGesture = props.gesture
      return createElement('GestureDetector', {}, props.children as never)
    },
  }
})

vi.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}))

vi.mock('../../../modules/tides/components/sky-note/lib/sky-note-reserve', () => ({
  skyNoteCappedFontScale: (rawFontScale: number) => Math.min(rawFontScale, 1.3),
}))

vi.mock('../star-dust', () => ({ StarDust: () => null }))
vi.mock('../mood-orb', () => ({ MoodOrb: () => null }))
vi.mock('./components/dial-prompt', () => ({
  DialPrompt: () => createElement('DialPrompt'),
}))
vi.mock('./components/dial-word', () => ({
  DialWord: () => createElement('DialWord'),
}))
vi.mock('./components/dial-beads', () => ({
  DialBeads: () => createElement('DialBeads'),
}))
vi.mock('./components/dial-hint', () => ({
  DialHint: () => createElement('DialHint'),
}))
vi.mock('./components/dial-settled-line', () => ({
  DialSettledLine: (props: { text: string }) =>
    createElement('DialSettledLine', props),
}))
vi.mock('./components/hold-invitation-ring', () => ({
  HoldInvitationRing: () => createElement('HoldInvitationRing'),
}))

const mocks = vi.hoisted(() => ({
  tapBegin: null as (() => void) | null,
  tapFinalize: null as ((event: unknown, success: boolean) => void) | null,
  detectorGesture: null as unknown,
  interactive: true,
  useMoonDialGesture: vi.fn(),
}))

vi.mock('./hooks/use-moon-dial-gesture', () => ({
  useMoonDialGesture: (options: Record<string, unknown>) => {
    mocks.useMoonDialGesture(options)
    return {
      composed: {},
      scrub: { value: 0 },
      holdProgress: { value: 0 },
      aimedIndex: null,
      displayedWordIndex: null,
      displayedMoodFamily: null,
      dragging: false,
      holding: false,
      commitPulse: { value: 0 },
      handleBeadJump: () => {},
    }
  },
}))

vi.mock('./hooks/use-lower-chrome-reveal', () => ({
  useLowerChromeReveal: () => ({ containerStyle: {}, interactive: mocks.interactive }),
}))

vi.mock('./hooks/use-dial-loading-glow', () => ({
  useDialLoadingGlow: () => ({ pulse: { value: 0 } }),
}))

vi.mock('./hooks/use-orb-center-glide', () => ({
  useOrbCenterGlide: () => ({ rootRef: { current: null }, orbRef: { current: null }, centerOffsetY: { value: 0 } }),
}))

const MOOD_WORDS = ['turbulent', 'heavy', 'steady', 'clear', 'bright'] as const

const PROMPT_TEXT = 'today feels'
const HINT_IDLE = 'how does today feel?'
const HINT_CHOSEN = 'hold the orb to go on'
const HINT_HOLDING = 'keep holding…'
const LOADING_TEXT = 'today is still arriving'

type Overrides = {
  value?: number | null
  ready?: boolean
  interactive?: boolean
  onHoldComplete?: () => void
  inviteHold?: boolean
  settledLine?: string | undefined
  onRestingPress?: (() => void) | undefined
  restingPressHint?: string | undefined
}

const renderDial = ({
  value = null,
  ready = true,
  interactive,
  onHoldComplete = vi.fn(),
  inviteHold = false,
  settledLine = undefined,
  onRestingPress = undefined,
  restingPressHint = undefined,
}: Overrides = {}) => {
  mocks.interactive = interactive ?? ready
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(MoonDial, {
        moodWords: MOOD_WORDS,
        moodColorIdxList: [0, 1, 2, 3, 4],
        value,
        promptText: PROMPT_TEXT,
        hintIdleText: HINT_IDLE,
        hintChosenText: HINT_CHOSEN,
        hintHoldingText: HINT_HOLDING,
        onChange: vi.fn(),
        onHoldComplete,
        bottomReserve: 120,
        ready,
        loadingText: LOADING_TEXT,
        inviteHold,
        settledLine,
        onRestingPress,
        restingPressHint,
      }),
    )
  })
  const root = renderer!.root
  const orb = root.findByType('GestureDetector' as never).findByType('AnimatedView' as never)
  const lowerChrome = root
    .findAllByType('AnimatedView' as never)
    .find((node) => node !== orb)
  return { root, orb, lowerChrome: lowerChrome! }
}

const activate = (
  orb: { props: Record<string, unknown> },
  actionName = 'activate',
) => {
  const handler = orb.props.onAccessibilityAction as
    | ((event: { nativeEvent: { actionName: string } }) => void)
    | undefined
  if (!handler) throw new Error('the orb exposes no accessibility action handler')
  handler({ nativeEvent: { actionName } })
}

describe('[MoonDial]', () => {
  it('Given a chosen mood, should expose the orb as a button named by that mood word', () => {
    const { orb } = renderDial({ value: 3 })

    expect(orb.props.accessibilityRole).toBe('button')
    expect(orb.props.accessibilityLabel).toBe('clear')
    expect(orb.props.accessibilityHint).toBe(HINT_CHOSEN)
  })

  it('Given nothing chosen yet, should name the orb with the prompt and hint the choose instruction', () => {
    const { orb } = renderDial({ value: null })

    expect(orb.props.accessibilityRole).toBe('button')
    expect(orb.props.accessibilityLabel).toBe(PROMPT_TEXT)
    expect(orb.props.accessibilityHint).toBe(HINT_IDLE)
  })

  it('Given the orb is reachable, should offer an activate action so the timed hold is not the only path', () => {
    const { orb } = renderDial({ value: 1 })

    expect(orb.props.accessibilityActions).toEqual([{ name: 'activate' }])
  })

  it('Given a chosen mood, activating the orb should complete the hold without a timed press', () => {
    const onHoldComplete = vi.fn()
    const { orb } = renderDial({ value: 2, onHoldComplete })

    activate(orb)

    expect(onHoldComplete).toHaveBeenCalledTimes(1)
  })

  it('Given no mood chosen, activating the orb should do nothing', () => {
    const onHoldComplete = vi.fn()
    const { orb } = renderDial({ value: null, onHoldComplete })

    activate(orb)

    expect(onHoldComplete).not.toHaveBeenCalled()
  })

  it('Given an action other than activate, should not complete the hold', () => {
    const onHoldComplete = vi.fn()
    const { orb } = renderDial({ value: 2, onHoldComplete })

    activate(orb, 'magicTap')

    expect(onHoldComplete).not.toHaveBeenCalled()
  })

  it('Given the dial is not ready, should expose no orb semantics at all', () => {
    const { orb } = renderDial({ value: 2, ready: false })

    expect(orb.props.accessibilityRole).toBeUndefined()
    expect(orb.props.accessibilityLabel).toBeUndefined()
    expect(orb.props.accessibilityHint).toBeUndefined()
    expect(orb.props.accessibilityActions).toBeUndefined()
    expect(orb.props.onAccessibilityAction).toBeUndefined()
    expect(orb.props.accessible).toBe(false)
    expect(orb.props.accessibilityElementsHidden).toBe(true)
    expect(orb.props.importantForAccessibility).toBe('no-hide-descendants')
  })

  it('Given the dial is not ready, should keep announcing the loading state and keep the lower chrome hidden', () => {
    const { root, lowerChrome } = renderDial({ value: 2, ready: false })
    const column = root.findByProps({ accessibilityLabel: LOADING_TEXT })

    expect(column.props.accessibilityState).toEqual({ busy: true })
    expect(lowerChrome.props.accessibilityElementsHidden).toBe(true)
    expect(lowerChrome.props.importantForAccessibility).toBe('no-hide-descendants')
  })

  it('Given the dial is ready, should let the lower chrome back into the accessibility tree', () => {
    const { lowerChrome } = renderDial({ value: 2, ready: true })

    expect(lowerChrome.props.accessibilityElementsHidden).toBe(false)
    expect(lowerChrome.props.importantForAccessibility).toBe('auto')
  })

  it('Given the reveal is ready but has not become interactive yet, should keep the lower chrome untappable and out of the accessibility tree, and tell the gesture hook it is not interactive', () => {
    const { lowerChrome } = renderDial({ value: 2, ready: true, interactive: false })

    expect(lowerChrome.props.pointerEvents).toBe('none')
    expect(lowerChrome.props.accessibilityElementsHidden).toBe(true)
    expect(lowerChrome.props.importantForAccessibility).toBe('no-hide-descendants')
    expect(mocks.useMoonDialGesture.mock.calls.at(-1)![0]).toMatchObject({ interactive: false })
  })

  it('Given the reveal has become interactive, should let touches through the lower chrome and tell the gesture hook it is interactive', () => {
    const { lowerChrome } = renderDial({ value: 2, ready: true, interactive: true })

    expect(lowerChrome.props.pointerEvents).toBe('auto')
    expect(lowerChrome.props.accessibilityElementsHidden).toBe(false)
    expect(lowerChrome.props.importantForAccessibility).toBe('auto')
    expect(mocks.useMoonDialGesture.mock.calls.at(-1)![0]).toMatchObject({ interactive: true })
  })

  it('Given no settled line, should render the word, prompt, beads and hint as usual', () => {
    const { root } = renderDial({ value: 2 })

    expect(root.findAllByType('DialWord' as never)).toHaveLength(1)
    expect(root.findAllByType('DialPrompt' as never)).toHaveLength(1)
    expect(root.findAllByType('DialBeads' as never)).toHaveLength(1)
    expect(root.findAllByType('DialHint' as never)).toHaveLength(1)
    expect(root.findAllByType('DialSettledLine' as never)).toHaveLength(0)
  })

  it('Given a settled line, should replace the word with it and drop the prompt, beads and hint', () => {
    const { root } = renderDial({ value: 2, settledLine: "That's it. That's the whole thing." })

    expect(root.findAllByType('DialWord' as never)).toHaveLength(0)
    expect(root.findAllByType('DialPrompt' as never)).toHaveLength(0)
    expect(root.findAllByType('DialBeads' as never)).toHaveLength(0)
    expect(root.findAllByType('DialHint' as never)).toHaveLength(0)
    const settled = root.findByType('DialSettledLine' as never)
    expect(settled.props.text).toBe("That's it. That's the whole thing.")
  })

  it('Given a settled line, should block touches on the faded chrome but keep it reachable by a screen reader so the settled line can be announced', () => {
    const { lowerChrome } = renderDial({
      value: 2,
      settledLine: "That's it. That's the whole thing.",
    })

    expect(lowerChrome.props.pointerEvents).toBe('none')
    expect(lowerChrome.props.accessibilityElementsHidden).toBe(false)
    expect(lowerChrome.props.importantForAccessibility).toBe('auto')
  })

  it('Given inviteHold is off, should never render the hold invitation ring', () => {
    const { root } = renderDial({ value: 2, inviteHold: false })

    expect(root.findAllByType('HoldInvitationRing' as never)).toHaveLength(0)
  })

  it('Given inviteHold is on, should render the hold invitation ring', () => {
    const { root } = renderDial({ value: 2, inviteHold: true })

    expect(root.findAllByType('HoldInvitationRing' as never)).toHaveLength(1)
  })

  describe('resting press', () => {
    const LINE = 'You can check in again once you accept the updated Terms.'

    it('Given a resting press on a settled dial, should replace the hold gesture with a single tap that opens it', () => {
      const onRestingPress = vi.fn()
      renderDial({ settledLine: LINE, onRestingPress })

      mocks.tapBegin!()
      mocks.tapFinalize!({}, true)

      expect(onRestingPress).toHaveBeenCalledTimes(1)
      expect(mocks.detectorGesture).not.toEqual({})
    })

    it('Given a touch that lifts without completing, should not open it', () => {
      const onRestingPress = vi.fn()
      renderDial({ settledLine: LINE, onRestingPress })

      mocks.tapBegin!()
      mocks.tapFinalize!({}, false)

      expect(onRestingPress).not.toHaveBeenCalled()
    })

    it('Given a resting press, should name the orb by the settled line, hint the destination and offer activate', () => {
      const onRestingPress = vi.fn()
      const { orb } = renderDial({
        settledLine: LINE,
        onRestingPress,
        restingPressHint: 'Opens the updated Terms.',
      })

      expect(orb.props.accessibilityRole).toBe('button')
      expect(orb.props.accessibilityLabel).toBe(LINE)
      expect(orb.props.accessibilityHint).toBe('Opens the updated Terms.')
      expect(orb.props.accessibilityActions).toEqual([{ name: 'activate' }])

      activate(orb)
      expect(onRestingPress).toHaveBeenCalledTimes(1)
    })

    it('Given a resting press, should hide the settled line from assistive tech so it is not read twice', () => {
      const { root } = renderDial({ settledLine: LINE, onRestingPress: vi.fn() })

      expect(root.findByType('DialSettledLine' as never).props.hiddenFromAssistiveTech).toBe(true)
    })

    it('Given a resting press without a settled line, should ignore it and keep the live dial', () => {
      const onRestingPress = vi.fn()
      const { root } = renderDial({ value: 2, onRestingPress })

      expect(root.findAllByType('DialPrompt' as never)).toHaveLength(1)
      expect(root.findAllByType('DialHint' as never)).toHaveLength(1)
    })

    it('Given a settled line without a resting press (onboarding), should leave the line readable by a screen reader', () => {
      const { root } = renderDial({ value: 2, settledLine: LINE })

      expect(root.findByType('DialSettledLine' as never).props.hiddenFromAssistiveTech).toBe(false)
    })
  })
})
