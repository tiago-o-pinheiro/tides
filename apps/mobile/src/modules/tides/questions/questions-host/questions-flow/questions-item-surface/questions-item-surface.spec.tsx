import { describe, expect, it, vi, afterEach } from 'vitest'
import { createElement, createRef, useRef, type RefObject } from 'react'
import type { Text as RNText } from 'react-native'
import TestRenderer, { act } from 'react-test-renderer'
import { colors, duration, radius, sizes, spacing, typography } from '@tides/styleguide'
import type { QuestionItemDefinition } from '../../../questions.types'

const device = vi.hoisted(() => ({ fontScale: 1, reduceMotion: false }))
const timing = vi.hoisted(() => vi.fn((value: unknown) => value))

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
    StyleSheet: { create: (styleMap: unknown) => styleMap },
    useWindowDimensions: () => ({ fontScale: device.fontScale }),
  }
})

vi.mock('react-native-reanimated', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: {
      View: mockPrimitive('AnimatedView'),
      Text: mockPrimitive('AnimatedText'),
    },
    Easing: { bezier: () => (progress: number) => progress },
    useAnimatedStyle: (build: () => unknown) => build(),
    useSharedValue: (initial: unknown) => {
      const held = useRef<{ value: unknown } | null>(null)
      if (!held.current) held.current = { value: initial }
      return held.current
    },
    useReducedMotion: () => device.reduceMotion,
    withTiming: timing,
  }
})

vi.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}))

vi.mock('expo-haptics', () => ({
  impactAsync: () => Promise.resolve(),
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('../../../../../language', () => ({
  useTranslate: () => (key: string) => key,
}))

vi.mock('expo-linear-gradient', () => ({
  LinearGradient: (props: Record<string, unknown>) => createElement('LinearGradient', props),
}))

vi.mock('react-native-svg', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props)
  return {
    default: primitive('Svg'),
    Circle: primitive('Circle'),
    Defs: primitive('Defs'),
    Line: primitive('Line'),
    Mask: primitive('Mask'),
    Path: primitive('Path'),
    Polygon: primitive('Polygon'),
    Rect: primitive('Rect'),
  }
})

vi.mock('@tides/ui', async () => {
  const actual = await vi.importActual<typeof import('@tides/ui')>('@tides/ui')
  return {
    IconButton: (props: Record<string, unknown>) => createElement('IconButton', props),
    QuietAction: actual.QuietAction,
  }
})

import { QuestionsItemSurface } from './questions-item-surface'
import { OptionRow } from './option-row'

const TEMPO: QuestionItemDefinition = {
  id: 'tempo',
  promptKey: 'you.questions.item.tempo.prompt',
  options: [
    { id: 'faster', labelKey: 'you.questions.item.tempo.option.faster' },
    { id: 'full', labelKey: 'you.questions.item.tempo.option.full' },
    { id: 'slow-suited', labelKey: 'you.questions.item.tempo.option.slow-suited' },
    { id: 'slow-dragged', labelKey: 'you.questions.item.tempo.option.slow-dragged' },
    { id: 'blurred', labelKey: 'you.questions.item.tempo.option.blurred' },
  ],
}

// The set carrying the off-ladder option, which must be a peer of the others.
const CONTACT: QuestionItemDefinition = {
  id: 'contact',
  promptKey: 'you.questions.item.contact.prompt',
  options: [
    { id: 'all-the-way', labelKey: 'you.questions.item.contact.option.all-the-way' },
    { id: 'partway', labelKey: 'you.questions.item.contact.option.partway' },
    { id: 'at-the-edge', labelKey: 'you.questions.item.contact.option.at-the-edge' },
    {
      id: 'nothing-recalled',
      labelKey: 'you.questions.item.contact.option.nothing-recalled',
    },
  ],
}

// The two sets that share the option id `both`, which is what makes a reused
// surface instance able to carry one item's state into the next.
const WEIGHT: QuestionItemDefinition = {
  id: 'weight',
  promptKey: 'you.questions.item.weight.prompt',
  options: [
    { id: 'walking-into', labelKey: 'you.questions.item.weight.option.walking-into' },
    { id: 'carrying', labelKey: 'you.questions.item.weight.option.carrying' },
    { id: 'both', labelKey: 'you.questions.item.weight.option.both' },
    { id: 'neither', labelKey: 'you.questions.item.weight.option.neither' },
  ],
}

const AGENCY: QuestionItemDefinition = {
  id: 'agency',
  promptKey: 'you.questions.item.agency.prompt',
  options: [
    { id: 'living', labelKey: 'you.questions.item.agency.option.living' },
    { id: 'both', labelKey: 'you.questions.item.agency.option.both' },
    { id: 'happened', labelKey: 'you.questions.item.agency.option.happened' },
    { id: 'not-thought', labelKey: 'you.questions.item.agency.option.not-thought' },
  ],
}

type Style = Record<string, unknown>

const flatten = (style: unknown): Style => {
  if (Array.isArray(style)) return Object.assign({}, ...style.map(flatten)) as Style
  return (style ?? {}) as Style
}

const APPEARANCE_ONLY = ['color', 'opacity', 'backgroundColor', 'transform']

const geometry = (style: unknown): Style => {
  const flat = { ...flatten(style) }
  for (const key of APPEARANCE_ONLY) delete flat[key]
  return flat
}

type Surface = {
  renderer: TestRenderer.ReactTestRenderer
  headerRef: RefObject<RNText | null>
  onChoose: ReturnType<typeof vi.fn>
  onPass: ReturnType<typeof vi.fn>
  onBack: ReturnType<typeof vi.fn>
  refresh: () => void
}

const render = (
  overrides: {
    item?: QuestionItemDefinition
    selectedOptionId?: string | null
  } = {},
): Surface => {
  const headerRef = createRef<RNText>()
  const onChoose = vi.fn()
  const onPass = vi.fn()
  const onBack = vi.fn()
  let renderer!: TestRenderer.ReactTestRenderer
  const element = () =>
    createElement(QuestionsItemSurface, {
      item: overrides.item ?? TEMPO,
      selectedOptionId: overrides.selectedOptionId ?? null,
      headerRef,
      answerDwellingRef: { current: false },
      onChoose,
      onPass,
      onBack,
    })
  act(() => {
    renderer = TestRenderer.create(element(), {
      createNodeMock: (element) => ({
        type: element.type,
        props: element.props as Record<string, unknown>,
      }),
    })
  })
  return {
    renderer,
    headerRef,
    onChoose,
    onPass,
    onBack,
    refresh: () => act(() => renderer.update(element())),
  }
}

const hostsIn = (scope: TestRenderer.ReactTestInstance, name: string) =>
  scope.findAll((node) => typeof node.type === 'string' && node.type === name)

const hostIn = (scope: TestRenderer.ReactTestInstance, name: string) =>
  hostsIn(scope, name)[0]!

const rowsOf = ({ renderer }: Surface) =>
  renderer.root.findAllByType(OptionRow).map((row) => {
    const animated = hostsIn(row, 'AnimatedView')
    return {
      pressable: hostIn(row, 'Pressable'),
      container: animated[0]!,
      wash: animated[1]!,
      gutter: hostIn(row, 'View'),
      dot: animated[2]!,
      label: hostIn(row, 'AnimatedText'),
    }
  })

const passText = ({ renderer }: Surface) =>
  hostsIn(renderer.root, 'Text').find(
    (node) => node.props.accessibilityRole !== 'header',
  )!

const buttonsIn = ({ renderer }: Surface) =>
  renderer.root.findAll(
    (node) =>
      typeof node.type === 'string' && node.props.accessibilityRole === 'button',
  )

const passButton = (surface: Surface) => buttonsIn(surface)[0]!

const questionText = ({ renderer }: Surface) =>
  hostsIn(renderer.root, 'Text').filter(
    (node) => node.props.accessibilityRole === 'header',
  )

const stringsIn = ({ renderer }: Surface): string[] => {
  const collected: string[] = []
  const walk = (node: TestRenderer.ReactTestRendererJSON | string) => {
    if (typeof node === 'string') {
      collected.push(node)
      return
    }
    for (const child of node.children ?? []) walk(child as never)
  }
  const tree = renderer.toJSON()
  for (const node of Array.isArray(tree) ? tree : tree ? [tree] : []) walk(node)
  return collected
}

afterEach(() => {
  vi.useRealTimers()
  device.fontScale = 1
  device.reduceMotion = false
  timing.mockClear()
})

describe('[QuestionsItemSurface]', () => {
  it('Given a selection is made, should move nothing — the dot gutter is reserved on every row in both states', () => {
    const atRest = rowsOf(render()).map((row) => ({
      container: geometry(row.container.props.style),
      gutter: geometry(row.gutter.props.style),
      dot: geometry(row.dot.props.style),
      label: geometry(row.label.props.style),
    }))
    const chosen = rowsOf(render({ selectedOptionId: 'slow-suited' })).map((row) => ({
      container: geometry(row.container.props.style),
      gutter: geometry(row.gutter.props.style),
      dot: geometry(row.dot.props.style),
      label: geometry(row.label.props.style),
    }))

    expect(chosen).toEqual(atRest)
    for (const row of atRest) {
      expect(row.gutter.width).toBe(sizes.questions.optionGutter)
      expect(row.dot.width).toBe(sizes.questions.selectionDot)
    }
  })

  it('Given a selection is made, should show it in two channels — ink and the dot, never colour alone', () => {
    const rows = rowsOf(render({ selectedOptionId: 'full' }))
    const inks = rows.map((row) => flatten(row.label.props.style).color)
    const dots = rows.map((row) => flatten(row.dot.props.style).opacity)

    expect(inks).toEqual([
      colors.text.tertiary,
      colors.text.primary,
      colors.text.tertiary,
      colors.text.tertiary,
      colors.text.tertiary,
    ])
    expect(dots).toEqual([0, 1, 0, 0, 0])
    expect(flatten(rows[1]!.dot.props.style).backgroundColor).toBe(colors.sage.ink)
    expect(rows.map((row) => row.pressable.props.accessibilityState)).toEqual([
      { selected: false },
      { selected: true },
      { selected: false },
      { selected: false },
      { selected: false },
    ])
  })

  it('Given larger type, should center the selection light beside the scaled first line', () => {
    for (const fontScale of [1, 1.3, 2]) {
      device.fontScale = fontScale
      const dot = rowsOf(render())[0]!.dot
      expect(flatten(dot.props.style).marginTop).toBe(
        (typography.reading.lineHeight * fontScale - sizes.questions.selectionDot) / 2,
      )
    }
  })

  it('Given a press and release, should show a bleeding wash then leave no persistent fill', () => {
    const surface = render()
    const row = rowsOf(surface)[0]!
    const washAtRest = flatten(row.wash.props.style)

    expect(washAtRest.opacity).toBe(0)
    expect(washAtRest.marginHorizontal).toBe(-spacing[3])
    expect(washAtRest.paddingHorizontal).toBe(spacing[3])
    expect(washAtRest.borderRadius).toBe(radius.lg)
    expect(row.wash.props.pointerEvents).toBe('none')

    timing.mockClear()
    act(() => row.pressable.props.onPressIn())
    surface.refresh()
    expect(flatten(rowsOf(surface)[0]!.wash.props.style)).toMatchObject({
      backgroundColor: colors.material.cardWashPress,
      opacity: 1,
    })
    expect(timing).toHaveBeenCalledWith(1, {
      duration: duration.gentle,
      easing: expect.any(Function),
    })

    act(() => rowsOf(surface)[0]!.pressable.props.onPressOut())
    surface.refresh()
    expect(flatten(rowsOf(surface)[0]!.wash.props.style).opacity).toBe(0)
    expect(timing).toHaveBeenCalledWith(0, {
      duration: duration.background,
      easing: expect.any(Function),
    })
  })

  it('Given reduced motion, should keep the press wash without scaling the row', () => {
    device.reduceMotion = true
    const surface = render()
    act(() => rowsOf(surface)[0]!.pressable.props.onPressIn())
    surface.refresh()

    expect(flatten(rowsOf(surface)[0]!.container.props.style).transform).toEqual([{ scale: 1 }])
    expect(flatten(rowsOf(surface)[0]!.wash.props.style).opacity).toBe(1)
  })

  it('Given nothing is chosen yet, should set every option identically at rest', () => {
    const rows = rowsOf(render())
    const appearances = rows.map((row) => ({
      container: flatten(row.container.props.style),
      gutter: flatten(row.gutter.props.style),
      dot: flatten(row.dot.props.style),
      label: flatten(row.label.props.style),
    }))

    for (const appearance of appearances) {
      expect(appearance).toEqual(appearances[0])
      expect(appearance.label.color).toBe(colors.text.secondary)
    }
  })

  it('Given the set carrying an off-ladder option, should style it identically to its peers — no separator, indent, extra gap or dimming', () => {
    const rows = rowsOf(render({ item: CONTACT }))
    const offLadder = rows[rows.length - 1]!
    const peer = rows[0]!

    expect(flatten(offLadder.container.props.style)).toEqual(
      flatten(peer.container.props.style),
    )
    expect(flatten(offLadder.gutter.props.style)).toEqual(
      flatten(peer.gutter.props.style),
    )
    expect(flatten(offLadder.label.props.style)).toEqual(
      flatten(peer.label.props.style),
    )
  })

  it('Given an option long enough to wrap, should grow rather than clamp — no line limit and no font ceiling', () => {
    const surface = render()
    for (const row of rowsOf(surface)) {
      expect(row.label.props.numberOfLines).toBeUndefined()
      expect(row.label.props.maxFontSizeMultiplier).toBeUndefined()
      const container = flatten(row.container.props.style)
      expect(container.minHeight).toBe(sizes.touchTarget.comfortable)
      expect(container.height).toBeUndefined()
    }
    const question = questionText(surface)[0]!
    expect(question.props.numberOfLines).toBeUndefined()
    expect(question.props.maxFontSizeMultiplier).toBeUndefined()
  })

  it('Given any item, should offer exactly one button beside the options — the pass, and no continue affordance', () => {
    const surface = render()
    const buttons = buttonsIn(surface)

    expect(buttons).toHaveLength(1)
    expect(buttons[0]!.props.accessibilityLabel).toBe('you.questions.pass')
  })

  it('Given the pass, should render at the same ink and no smaller than a resting option', () => {
    const surface = render()
    const pass = flatten(passText(surface).props.style)
    const restingOption = flatten(rowsOf(surface)[0]!.label.props.style)

    expect(pass.color).toBe(restingOption.color)
    expect(pass.color).toBe(colors.text.secondary)
    expect(pass.fontSize).toBe(typography.action.fontSize)
    expect(flatten(passButton(surface).props.style).opacity).toBeUndefined()
  })

  it('Given the surface renders, should carry no numeral anywhere', () => {
    const strings = stringsIn(render())

    expect(strings.length).toBeGreaterThan(0)
    expect(strings.join(' ')).not.toMatch(/\d/)
  })

  it('Given the question, should be the heading the passed ref resolves to', () => {
    const surface = render()
    const headings = questionText(surface)

    expect(headings).toHaveLength(1)
    expect(surface.headerRef.current).not.toBeNull()
    expect(
      (surface.headerRef.current as unknown as { props: Record<string, unknown> })
        .props.children,
    ).toBe('you.questions.item.tempo.prompt')
    expect(
      (surface.headerRef.current as unknown as { props: Record<string, unknown> })
        .props.accessibilityRole,
    ).toBe('header')
  })

  it('Given the option column, should be a radio group of radios', () => {
    const surface = render()
    const group = surface.renderer.root.findAll(
      (node) =>
        typeof node.type === 'string' &&
        node.props.accessibilityRole === 'radiogroup',
    )

    expect(group).toHaveLength(1)
    expect(hostsIn(group[0]!, 'Pressable')).toHaveLength(TEMPO.options.length)
    for (const row of rowsOf(surface)) {
      expect(row.pressable.props.accessibilityRole).toBe('radio')
    }
  })

  it('Given an option is tapped, should light it first and advance only after the dwell', () => {
    vi.useFakeTimers()
    const surface = render()
    const rows = rowsOf(surface)

    act(() => {
      rows[2]!.pressable.props.onPress()
    })

    expect(surface.onChoose).not.toHaveBeenCalled()
    surface.refresh()
    const lit = rowsOf(surface)
    expect(flatten(lit[2]!.label.props.style).color).toBe(colors.text.primary)
    expect(flatten(lit[2]!.dot.props.style).opacity).toBe(1)

    act(() => {
      vi.advanceTimersByTime(duration.slow - 1)
    })
    expect(surface.onChoose).not.toHaveBeenCalled()

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(surface.onChoose).toHaveBeenCalledExactlyOnceWith('slow-suited')
  })

  it('Given the pass is tapped, should hold the same dwell and then advance', () => {
    vi.useFakeTimers()
    const surface = render()

    act(() => {
      passButton(surface).props.onPress()
    })
    expect(surface.onPass).not.toHaveBeenCalled()

    act(() => {
      vi.advanceTimersByTime(duration.slow)
    })
    expect(surface.onPass).toHaveBeenCalledOnce()
    expect(surface.onChoose).not.toHaveBeenCalled()
  })

  it('Given a second input during the dwell, should be ignored so one item yields one answer', () => {
    vi.useFakeTimers()
    const surface = render()
    const rows = rowsOf(surface)

    act(() => {
      rows[0]!.pressable.props.onPress()
    })
    act(() => {
      rows[1]!.pressable.props.onPress()
      passButton(surface).props.onPress()
      hostIn(surface.renderer.root, 'IconButton').props.onPress()
    })
    act(() => {
      vi.advanceTimersByTime(duration.slow)
    })

    expect(surface.onChoose).toHaveBeenCalledExactlyOnceWith('faster')
    expect(surface.onPass).not.toHaveBeenCalled()
    expect(surface.onBack).not.toHaveBeenCalled()
  })

  it('Given two taps inside one frame, should leave exactly one recorder running', () => {
    vi.useFakeTimers()
    const surface = render()
    const rows = rowsOf(surface)

    act(() => {
      rows[0]!.pressable.props.onPress()
      rows[3]!.pressable.props.onPress()
    })
    act(() => {
      vi.advanceTimersByTime(duration.slow)
    })

    expect(surface.onChoose).toHaveBeenCalledExactlyOnceWith('slow-dragged')
  })

  it('Given the surface instance is reused for the next item, should carry nothing of the previous one into a shared option id', () => {
    vi.useFakeTimers()
    const headerRef = createRef<RNText>()
    const props = {
      selectedOptionId: null,
      headerRef,
      answerDwellingRef: { current: false },
      onChoose: vi.fn(),
      onPass: vi.fn(),
      onBack: vi.fn(),
    }
    let renderer!: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(
        createElement(QuestionsItemSurface, { ...props, item: WEIGHT }),
      )
    })
    const both = renderer.root.findAllByType(OptionRow)[2]!
    expect(both.props.optionId).toBe('both')
    act(() => {
      hostIn(both, 'Pressable').props.onPress()
    })
    act(() => {
      renderer.update(
        createElement(QuestionsItemSurface, { ...props, item: AGENCY }),
      )
    })

    for (const row of renderer.root.findAllByType(OptionRow)) {
      expect(flatten(hostIn(row, 'AnimatedText').props.style).color).toBe(
        colors.text.secondary,
      )
      expect(flatten(hostsIn(row, 'AnimatedView')[2]!.props.style).opacity).toBe(0)
      expect(hostIn(row, 'Pressable').props.accessibilityState).toEqual({
        selected: false,
      })
    }
  })

  it('Given the back control, should carry the flow back label and defer to the caller', () => {
    const surface = render()
    const back = hostIn(surface.renderer.root, 'IconButton')

    expect(back.props.glyph).toBe('back')
    expect(back.props.accessibilityLabel).toBe('you.questions.back.a11y')
    act(() => {
      back.props.onPress()
    })
    expect(surface.onBack).toHaveBeenCalledOnce()
  })
})
