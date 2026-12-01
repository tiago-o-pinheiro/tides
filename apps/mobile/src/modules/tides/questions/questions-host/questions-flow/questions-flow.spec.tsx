import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, useRef, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import type { Models } from '@tides/models'
import { delay, duration } from '@tides/styleguide'
import { QUESTION_ITEMS } from '../../questions.items'
import type { QuestionItemDefinition, QuestionsExit } from '../../questions.types'

const mocks = vi.hoisted(() => ({
  backHandlers: [] as Array<() => boolean>,
}))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    Pressable: primitive('Pressable'),
    ScrollView: primitive('ScrollView'),
    StyleSheet: { create: (value: unknown) => value, absoluteFillObject: {} },
    useWindowDimensions: () => ({ fontScale: 1 }),
    AccessibilityInfo: {
      isReduceMotionEnabled: () => Promise.resolve(false),
      addEventListener: () => ({ remove: () => {} }),
      setAccessibilityFocus: () => {},
    },
    findNodeHandle: () => null,
    BackHandler: {
      addEventListener: (_event: string, handler: () => boolean) => {
        mocks.backHandlers.push(handler)
        return {
          remove: () => {
            mocks.backHandlers = mocks.backHandlers.filter((held) => held !== handler)
          },
        }
      },
    },
  }
})

vi.mock('react-native-reanimated', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    default: { View: primitive('AnimatedView'), Text: primitive('AnimatedText') },
    useAnimatedStyle: (factory: () => unknown) => factory(),
    useReducedMotion: () => false,
    useSharedValue: (initial: unknown) => {
      const held = useRef<{ value: unknown } | null>(null)
      if (!held.current) held.current = { value: initial }
      return held.current
    },
    withTiming: (toValue: unknown) => toValue,
    Easing: { bezier: () => (progress: number) => progress },
  }
})

vi.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 44, bottom: 34, left: 0, right: 0 }),
}))

vi.mock('expo-haptics', () => ({
  impactAsync: () => Promise.resolve(),
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('../../../../language', () => ({
  useTranslate: () => (key: string) => key,
}))

vi.mock('../../../../../common/components', () => ({}))

vi.mock('@tides/ui', () => ({
  Button: (props: Record<string, unknown>) => createElement('Button', props),
  IconButton: (props: Record<string, unknown>) => createElement('IconButton', props),
  FooterApron: (props: Record<string, unknown>) => createElement('FooterApron', props),
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
}))

vi.mock('../../../../../common/widgets', () => ({
  ChoicePair: (props: { children?: ReactNode }) =>
    createElement('ChoicePair', props, props.children),
}))

import { ClosingSurface } from './closing-surface'
import { IntroSurface } from './intro-surface'
import { QuestionsFlow } from './questions-flow'
import { QuestionsItemSurface } from './questions-item-surface'

const ANIMATED_VIEW: string = 'AnimatedView'

const SURFACES = [
  ['intro', IntroSurface],
  ['item', QuestionsItemSurface],
  ['closing', ClosingSurface],
] as const

const withoutMovement = QUESTION_ITEMS.filter((item) => item.id !== 'movement')

const itemSets: ReadonlyArray<[string, readonly QuestionItemDefinition[]]> = [
  ['the authored set', QUESTION_ITEMS],
  ['the set with `movement` dropped', withoutMovement],
]

const renderFlow = (items: readonly QuestionItemDefinition[]) => {
  const onConsent = vi.fn<(decision: Models.QuestionsConsentDecision) => void>()
  const onExit = vi.fn<(exit: QuestionsExit) => void>()
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(QuestionsFlow, {
        open: true,
        items,
        showIntro: true,
        onConsent,
        onExit,
      }),
    )
  })
  const root = renderer!.root

  // Every stage change hands over across a departure, an arrival and — into the
  // closing surface — an ambient gap; a selection first sits through its own lit
  // beat. Each pass is its own `act` because a timer that changes the stage only
  // commits at the end of the one it fired in, and the departure timers are
  // scheduled by the effect that commit runs.
  const settle = () => {
    for (let pass = 0; pass < 4; pass += 1) {
      act(() => {
        vi.advanceTimersByTime(2000)
      })
    }
  }

  const chromeBackButtons = () => root.findAll((node) => node.props.glyph === 'back')

  const press = (element: { props: Record<string, unknown> }) => {
    act(() => {
      ;(element.props.onPress as () => void)()
    })
    settle()
  }

  const layerAround = (instance: TestRenderer.ReactTestInstance) => {
    let node: TestRenderer.ReactTestInstance | null = instance
    while (node && node.type !== ANIMATED_VIEW) node = node.parent
    if (!node) throw new Error('no layer above the surface')
    return node
  }

  const optionNamed = (optionLabelKey: string) =>
    root.findAll(
      (node) =>
        node.props.accessibilityRole === 'radio' &&
        node.props.accessibilityLabel === optionLabelKey,
    )[0]!

  return {
    onConsent,
    onExit,
    settle,
    advance: (ms: number) => {
      act(() => {
        vi.advanceTimersByTime(ms)
      })
    },
    tapOption: (optionLabelKey: string) => {
      act(() => {
        ;(optionNamed(optionLabelKey).props.onPress as () => void)()
      })
    },
    hardwareBackAlone: () => {
      act(() => {
        for (const handler of [...mocks.backHandlers]) handler()
      })
    },
    mountedItemIds: () =>
      root.findAllByType(QuestionsItemSurface).map((node) => node.props.item.id as string),
    layerOf: (surface: (typeof SURFACES)[number][1]) =>
      layerAround(root.findByType(surface)).props as Record<string, unknown>,
    mountedSurfaces: () =>
      SURFACES.filter(([, component]) => root.findAllByType(component).length > 0).map(
        ([name]) => name,
      ),
    mountedItemId: () => root.findByType(QuestionsItemSurface).props.item.id as string,
    accept: () =>
      press(
        root.findAll(
          (node) => node.props.label === 'you.questions.intro.accept',
        )[0]!,
      ),
    decline: () =>
      press(
        root.findAll(
          (node) => node.props.label === 'you.questions.intro.decline',
        )[0]!,
      ),
    chooseOption: (optionLabelKey: string) =>
      press(
        root.findAll(
          (node) =>
            node.props.accessibilityRole === 'radio' &&
            node.props.accessibilityLabel === optionLabelKey,
        )[0]!,
      ),
    pass: () =>
      press(root.findAll((node) => node.props.label === 'you.questions.pass')[0]!),
    chromeBack: () => press(chromeBackButtons()[0]!),
    keep: () =>
      press(
        root.findAll((node) => node.props.label === 'you.questions.closing.keep')[0]!,
      ),
    hardwareBack: () => {
      act(() => {
        for (const handler of [...mocks.backHandlers]) handler()
      })
      settle()
    },
    hasChromeBack: () => chromeBackButtons().length > 0,
  }
}

beforeEach(() => {
  mocks.backHandlers = []
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe.each(itemSets)('[QuestionsFlow] over %s', (_label, items) => {
  it('Given the flow opens, should render the explanation surface and nothing else', () => {
    const flow = renderFlow(items)

    expect(flow.mountedSurfaces()).toEqual(['intro'])
  })

  it('Given the act is granted, should render the item surface carrying the first authored item', () => {
    const flow = renderFlow(items)

    flow.accept()

    expect(flow.mountedSurfaces()).toEqual(['item'])
    expect(flow.mountedItemId()).toEqual(items[0]!.id)
    expect(flow.onConsent).toHaveBeenCalledExactlyOnceWith('granted')
  })

  it('Given the act is refused, should record the refusal and leave without reaching a single item', () => {
    const flow = renderFlow(items)

    flow.decline()

    expect(flow.onConsent).toHaveBeenCalledExactlyOnceWith('refused')
    expect(flow.onExit).toHaveBeenCalledExactlyOnceWith({
      reason: 'left',
      answers: [],
    })
  })

  it('Given every item is answered in turn, should render each authored item in order and then the closing surface', () => {
    const flow = renderFlow(items)
    flow.accept()

    for (const item of items) {
      expect(flow.mountedSurfaces()).toEqual(['item'])
      expect(flow.mountedItemId()).toEqual(item.id)
      flow.chooseOption(item.options[0]!.labelKey)
    }

    expect(flow.mountedSurfaces()).toEqual(['closing'])
  })

  it('Given every item is passed, should still reach the closing surface when the array is exhausted', () => {
    const flow = renderFlow(items)
    flow.accept()

    for (const item of items) {
      expect(flow.mountedItemId()).toEqual(item.id)
      flow.pass()
    }

    expect(flow.mountedSurfaces()).toEqual(['closing'])
  })

  it('Given the first item, should reach the explanation again on back', () => {
    const flow = renderFlow(items)
    flow.accept()

    flow.chromeBack()

    expect(flow.mountedSurfaces()).toEqual(['intro'])
    expect(flow.onExit).not.toHaveBeenCalled()
  })

  it('Given the closing surface, should carry no chrome row to go back through', () => {
    const flow = renderFlow(items)
    flow.accept()
    for (const item of items) flow.chooseOption(item.options[0]!.labelKey)

    expect(flow.hasChromeBack()).toEqual(false)
  })
})

describe('[QuestionsFlow] leaving', () => {
  it('Given the explanation, should leave on back rather than open an item', () => {
    const flow = renderFlow(QUESTION_ITEMS)

    flow.chromeBack()

    expect(flow.onExit).toHaveBeenCalledWith({ reason: 'left', answers: [] })
  })

  it('lets a person revisit an answered item, change it, then return and leave', () => {
    const flow = renderFlow(QUESTION_ITEMS)
    const first = QUESTION_ITEMS[0]!
    const second = QUESTION_ITEMS[1]!
    flow.accept()
    flow.chooseOption(first.options[0]!.labelKey)

    flow.chromeBack()
    expect(flow.mountedItemId()).toBe(first.id)

    flow.chooseOption(first.options[1]!.labelKey)
    expect(flow.mountedItemId()).toBe(second.id)

    flow.chromeBack()
    flow.chromeBack()
    expect(flow.mountedSurfaces()).toEqual(['intro'])
    flow.chromeBack()

    expect(flow.onExit).toHaveBeenCalledExactlyOnceWith({
      reason: 'left',
      answers: [{ itemId: first.id, kind: 'answered', optionId: first.options[1]!.id }],
    })
  })

  it('Given the closing surface, should read hardware back as `do not keep`', () => {
    const flow = renderFlow(QUESTION_ITEMS)
    flow.accept()
    for (const item of QUESTION_ITEMS) flow.chooseOption(item.options[0]!.labelKey)

    flow.hardwareBack()

    expect(flow.onExit).toHaveBeenCalledWith({
      reason: 'discarded',
      answers: QUESTION_ITEMS.map((item) => ({
        itemId: item.id,
        kind: 'answered',
        optionId: item.options[0]!.id,
      })),
    })
  })

  it('Given the closing surface, should carry what was answered out through `keep`', () => {
    const flow = renderFlow(QUESTION_ITEMS)
    flow.accept()
    for (const item of QUESTION_ITEMS) flow.chooseOption(item.options[0]!.labelKey)

    flow.keep()

    expect(flow.onExit).toHaveBeenCalledWith({
      reason: 'kept',
      answers: QUESTION_ITEMS.map((item) => ({
        itemId: item.id,
        kind: 'answered',
        optionId: item.options[0]!.id,
      })),
    })
  })
})

describe('[QuestionsFlow] the arriving layer', () => {
  const answerAllButTheLast = (flow: ReturnType<typeof renderFlow>) => {
    for (const item of QUESTION_ITEMS.slice(0, -1)) {
      flow.chooseOption(item.options[0]!.labelKey)
    }
  }

  const openTheClosingGap = () => {
    const flow = renderFlow(QUESTION_ITEMS)
    flow.accept()
    answerAllButTheLast(flow)
    const last = QUESTION_ITEMS[QUESTION_ITEMS.length - 1]!
    flow.tapOption(last.options[0]!.labelKey)
    flow.advance(duration.slow)
    return flow
  }

  it('Given the closing surface is still inside its 600 ms gap, should take no tap on a surface nobody has seen yet', () => {
    const flow = openTheClosingGap()

    expect(flow.mountedSurfaces()).toContain('closing')
    expect(flow.layerOf(ClosingSurface).pointerEvents).toEqual('none')
    expect(flow.onExit).not.toHaveBeenCalled()
  })

  it('Given the closing surface is still arriving, should be out of the accessibility tree on both platforms', () => {
    const flow = openTheClosingGap()

    expect(flow.layerOf(ClosingSurface).accessibilityElementsHidden).toEqual(true)
    expect(flow.layerOf(ClosingSurface).importantForAccessibility).toEqual(
      'no-hide-descendants',
    )
  })

  it('Given the closing surface has settled, should take touches and be readable again', () => {
    const flow = openTheClosingGap()

    flow.advance(delay.ambient + duration.expand)

    expect(flow.layerOf(ClosingSurface).pointerEvents).toEqual('auto')
    expect(flow.layerOf(ClosingSurface).accessibilityElementsHidden).toEqual(false)
    expect(flow.layerOf(ClosingSurface).importantForAccessibility).toEqual('auto')
  })

  it('Given the two surfaces overlap, should keep the outgoing one out of reach and out of the reading order', () => {
    const flow = openTheClosingGap()

    const leaving = flow.layerOf(QuestionsItemSurface)

    expect(leaving.pointerEvents).toEqual('none')
    expect(leaving.accessibilityElementsHidden).toEqual(true)
    expect(leaving.importantForAccessibility).toEqual('no-hide-descendants')
  })
})

describe('[QuestionsFlow] hardware back against the selection dwell', () => {
  const dwellOnTheSecondItem = () => {
    const flow = renderFlow(QUESTION_ITEMS)
    flow.accept()
    flow.chooseOption(QUESTION_ITEMS[0]!.options[0]!.labelKey)
    flow.tapOption(QUESTION_ITEMS[1]!.options[0]!.labelKey)
    return flow
  }

  it('Given a selection is dwelling, should let hardware back move nothing — back must never read as forward', () => {
    const flow = dwellOnTheSecondItem()

    flow.hardwareBackAlone()

    expect(flow.mountedItemIds()).toEqual([QUESTION_ITEMS[1]!.id])
    expect(flow.onExit).not.toHaveBeenCalled()
  })

  it('Given the dwell then finishes, should land on the next item exactly as the tap asked', () => {
    const flow = dwellOnTheSecondItem()
    flow.hardwareBackAlone()

    flow.settle()

    expect(flow.mountedItemIds()).toEqual([QUESTION_ITEMS[2]!.id])
    expect(flow.onExit).not.toHaveBeenCalled()
  })

  it('Given two hardware backs inside one dwell, should not leave the flow', () => {
    const flow = renderFlow(QUESTION_ITEMS)
    flow.accept()
    flow.tapOption(QUESTION_ITEMS[0]!.options[0]!.labelKey)

    flow.hardwareBackAlone()
    flow.hardwareBackAlone()

    expect(flow.onExit).not.toHaveBeenCalled()
  })

  it('Given the dwell carried the flow on to the closing surface, should let hardware back reach the refusal again', () => {
    const flow = renderFlow(QUESTION_ITEMS)
    flow.accept()
    for (const item of QUESTION_ITEMS.slice(0, -1)) {
      flow.chooseOption(item.options[0]!.labelKey)
    }
    const last = QUESTION_ITEMS[QUESTION_ITEMS.length - 1]!
    flow.tapOption(last.options[0]!.labelKey)
    flow.hardwareBackAlone()
    flow.settle()

    flow.hardwareBackAlone()

    expect(flow.mountedSurfaces()).toEqual(['closing'])
    expect(flow.onExit).toHaveBeenCalledExactlyOnceWith({
      reason: 'discarded',
      answers: QUESTION_ITEMS.map((item) => ({
        itemId: item.id,
        kind: 'answered',
        optionId: item.options[0]!.id,
      })),
    })
  })

  it('Given no dwell is held, should still leave the flow on hardware back from the explanation', () => {
    const flow = renderFlow(QUESTION_ITEMS)

    flow.hardwareBackAlone()

    expect(flow.onExit).toHaveBeenCalledWith({ reason: 'left', answers: [] })
  })
})
