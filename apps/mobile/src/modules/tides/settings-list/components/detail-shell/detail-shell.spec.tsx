import { afterEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

type KeyboardListener = (event: { endCoordinates: { height: number } }) => void

const keyboardListeners = new Map<string, Set<KeyboardListener>>()

const emitKeyboard = (event: string, height: number) => {
  for (const listener of keyboardListeners.get(event) ?? []) {
    listener({ endCoordinates: { height } })
  }
}

vi.mock('@react-native-masked-view/masked-view', () => ({
  default: ({ children }: { children?: unknown }) => children ?? null,
}))

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: mockPrimitive('View'),
    Text: mockPrimitive('Text'),
    Pressable: mockPrimitive('Pressable'),
    ScrollView: mockPrimitive('ScrollView'),
    Platform: { OS: 'android' },
    AccessibilityInfo: {
      isReduceMotionEnabled: () => Promise.resolve(false),
      addEventListener: () => ({ remove: () => {} }),
    },
    Keyboard: {
      addListener: (event: string, listener: KeyboardListener) => {
        const set = keyboardListeners.get(event) ?? new Set<KeyboardListener>()
        set.add(listener)
        keyboardListeners.set(event, set)
        return { remove: () => set.delete(listener) }
      },
    },
    StyleSheet: { create: (styles: unknown) => styles },
  }
})

vi.mock('react-native-reanimated', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: { View: mockPrimitive('AnimatedView') },
    Easing: { bezier: () => (t: number) => t },
    useAnimatedStyle: (fn: () => unknown) => fn(),
    useSharedValue: (initial: number) => ({ value: initial }),
    withTiming: (toValue: number) => toValue,
    interpolateColor: (_progress: number, _input: number[], output: string[]) => output[0],
    interpolate: (_progress: number, _input: number[], output: number[]) => output[0],
  }
})

vi.mock('expo-haptics', () => ({
  impactAsync: () => Promise.resolve(),
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('expo-linear-gradient', () => ({
  LinearGradient: (props: Record<string, unknown>) =>
    createElement('LinearGradient', props),
}))

vi.mock('react-native-svg', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: mockPrimitive('Svg'),
    Circle: mockPrimitive('Circle'),
    Line: mockPrimitive('Line'),
    Path: mockPrimitive('Path'),
  }
})

import { detailScrollBottomInset } from './styles'
import { DetailBody, DetailShell, DetailTitle } from './detail-shell'

const flatStyle = (style: unknown): Record<string, unknown> =>
  Object.assign(
    {},
    ...(Array.isArray(style) ? style : [style]).filter(Boolean),
  ) as Record<string, unknown>

const renderBody = () => {
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(DetailBody, { children: createElement('Text' as never, {}, 'body') }),
    )
  })
  return tree!
}

const scrollBottomPadding = (tree: TestRenderer.ReactTestRenderer) => {
  const scroll = tree.root.findByType('ScrollView' as never)
  const layers = scroll.props.contentContainerStyle as ReadonlyArray<
    Record<string, unknown>
  >
  return (Object.assign({}, ...layers) as { paddingBottom: number }).paddingBottom
}

describe('[DetailShell]', () => {
  it('Given a crumb, should render it in the header', () => {
    let tree: TestRenderer.ReactTestRenderer
    act(() => {
      tree = TestRenderer.create(
        createElement(DetailShell, {
          crumb: 'Account',
          onBack: vi.fn(),
          backLabel: 'Back',
          children: createElement('Text' as never, {}, 'body'),
        }),
      )
    })
    const texts = tree!.root.findAllByType('Text' as never)
    expect(texts.some((t) => t.props.children === 'Account')).toBe(true)
  })

  it('Given a back press, should call onBack', () => {
    const onBack = vi.fn()
    let tree: TestRenderer.ReactTestRenderer
    act(() => {
      tree = TestRenderer.create(
        createElement(DetailShell, {
          crumb: 'Account',
          onBack,
          backLabel: 'Back',
          children: null,
        }),
      )
    })
    const pressable = tree!.root.findByType('Pressable' as never)
    act(() => {
      ;(pressable.props as { onPress: () => void }).onPress()
    })
    expect(onBack).toHaveBeenCalledTimes(1)
  })
})

describe('[DetailTitle]', () => {
  it('Given an aside, should render both the title and the aside', () => {
    let tree: TestRenderer.ReactTestRenderer
    act(() => {
      tree = TestRenderer.create(
        createElement(DetailTitle, { aside: 'What should we call you?', children: 'Name' }),
      )
    })
    const texts = tree!.root.findAllByType('Text' as never)
    expect(texts[0]!.props.children).toBe('Name')
    expect(texts[1]!.props.children).toBe('What should we call you?')
  })

  it('Given no aside, should render only the title', () => {
    let tree: TestRenderer.ReactTestRenderer
    act(() => {
      tree = TestRenderer.create(createElement(DetailTitle, { children: 'Name' }))
    })
    expect(tree!.root.findAllByType('Text' as never)).toHaveLength(1)
  })

  it('Given the centered variant, should center both the title and wrapped aside', () => {
    let tree: TestRenderer.ReactTestRenderer
    act(() => {
      tree = TestRenderer.create(
        createElement(DetailTitle, {
          aside: 'Someone is here to listen.',
          centered: true,
          children: 'Need someone to talk to?',
        }),
      )
    })

    for (const text of tree!.root.findAllByType('Text' as never)) {
      expect(flatStyle(text.props.style).textAlign).toBe('center')
    }
  })

  it('Given no variant, should keep the settings detail title and aside left-aligned', () => {
    let tree: TestRenderer.ReactTestRenderer
    act(() => {
      tree = TestRenderer.create(
        createElement(DetailTitle, {
          aside: 'What should we call you?',
          children: 'Name',
        }),
      )
    })

    for (const text of tree!.root.findAllByType('Text' as never)) {
      expect(flatStyle(text.props.style).textAlign).toBeUndefined()
    }
  })
})

describe('[DetailBody]', () => {
  afterEach(() => {
    act(() => {
      emitKeyboard('keyboardDidHide', 0)
    })
    keyboardListeners.clear()
  })

  it('Given an open keyboard, should grow the scroll extent by its height so occluded content can be reached', () => {
    const tree = renderBody()
    act(() => {
      emitKeyboard('keyboardDidShow', 420)
    })
    expect(scrollBottomPadding(tree)).toBe(detailScrollBottomInset + 420)
  })

  it('Given no keyboard, should keep the resting bottom breathing room unchanged', () => {
    expect(scrollBottomPadding(renderBody())).toBe(detailScrollBottomInset)
  })

  it('Given a dismissed keyboard, should return to the resting bottom breathing room', () => {
    const tree = renderBody()
    act(() => {
      emitKeyboard('keyboardDidShow', 420)
    })
    act(() => {
      emitKeyboard('keyboardDidHide', 0)
    })
    expect(scrollBottomPadding(tree)).toBe(detailScrollBottomInset)
  })

  it('Given a result list under the keyboard, should let a tap land rather than be spent dismissing the keyboard', () => {
    expect(
      renderBody().root.findByType('ScrollView' as never).props.keyboardShouldPersistTaps,
    ).toBe('handled')
  })

  it('Given a drag towards content the keyboard hides, should not dismiss the keyboard mid-gesture', () => {
    expect(
      renderBody().root.findByType('ScrollView' as never).props.keyboardDismissMode,
    ).not.toBe('on-drag')
  })
})
