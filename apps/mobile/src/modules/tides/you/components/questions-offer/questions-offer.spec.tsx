import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { colors, radius, sizes, spacing, typography } from '@tides/styleguide'

vi.mock('@tides/ui', () => ({
  Button: (props: Record<string, unknown>) => createElement('Button', props),
}))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    StyleSheet: { create: (styles: unknown) => styles },
    Platform: { OS: 'ios', Version: 18, select: (spec: Record<string, unknown>) => spec.ios },
  }
})

vi.mock('react-native-reanimated', () => ({
  Easing: {
    bezier: () => (t: number) => t,
    out: (fn: unknown) => fn,
    inOut: (fn: unknown) => fn,
    linear: (t: number) => t,
    cubic: (t: number) => t,
  },
}))

vi.mock('../../../../../common/components', () => ({}))

vi.mock('../../../../language', () => ({
  useTranslate: () => (id: string) => id,
}))

import { QuestionsOffer } from './questions-offer'

const flatten = (style: unknown): Record<string, unknown> => {
  if (Array.isArray(style)) {
    return style.reduce<Record<string, unknown>>(
      (merged, entry) => ({ ...merged, ...flatten(entry) }),
      {},
    )
  }
  if (style === null || typeof style !== 'object') return {}
  return style as Record<string, unknown>
}

const render = (onPress: () => void = () => {}, onDecline: () => void = () => {}) => {
  let tree: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    tree = TestRenderer.create(createElement(QuestionsOffer, { onPress, onDecline }))
  })
  if (!tree) throw new Error('QuestionsOffer did not render')
  return tree as TestRenderer.ReactTestRenderer
}

const viewsOf = (tree: TestRenderer.ReactTestRenderer) =>
  tree.root.findAllByType('View' as never)

const rootOf = (tree: TestRenderer.ReactTestRenderer) => flatten(viewsOf(tree)[0]?.props.style)

const utteranceOf = (tree: TestRenderer.ReactTestRenderer) =>
  flatten(viewsOf(tree)[1]?.props.style)

const choicesWrapOf = (tree: TestRenderer.ReactTestRenderer) =>
  flatten(viewsOf(tree)[2]?.props.style)

const textsOf = (tree: TestRenderer.ReactTestRenderer) =>
  tree.root.findAllByType('Text' as never)

const lineOf = (tree: TestRenderer.ReactTestRenderer) => textsOf(tree)[0]!

const cadenceOf = (tree: TestRenderer.ReactTestRenderer) => textsOf(tree)[1]!

const choicesOf = (tree: TestRenderer.ReactTestRenderer) =>
  tree.root.findAllByType('Button' as never)

describe('[QuestionsOffer]', () => {
  it('Given the interval above belongs to the portrait, should claim none of it', () => {
    expect(rootOf(render()).marginTop).toBeUndefined()
  })

  it('Given the natal branch or the closer follows, should own the movement into it', () => {
    expect(rootOf(render()).marginBottom).toBe(spacing[13])
  })

  it('Given the choices answer the utterance above them, should hold the comp interval between the two', () => {
    expect(rootOf(render()).gap).toBe(spacing[6])
  })

  it('Given the cadence explains the line it follows, should bind the two closer than either sits to the choices', () => {
    const tree = render()

    expect(utteranceOf(tree).gap).toBe(spacing[2])
    expect(utteranceOf(tree).gap).toBeLessThan(rootOf(tree).gap as number)
  })

  it('Given the cadence is the second sentence of one utterance, should follow the line rather than precede it', () => {
    const tree = render()

    expect(lineOf(tree).props.children).toBe('you.questions.offer.line')
    expect(cadenceOf(tree).props.children).toBe('you.questions.offer.cadence')
  })

  it('Given the note is an aside to the line, should recede by exactly one register rather than share its treatment', () => {
    const tree = render()
    const line = flatten(lineOf(tree).props.style)
    const note = flatten(cadenceOf(tree).props.style)

    expect(line.fontFamily).toBe(typography.reading.fontFamily)
    expect(note.fontFamily).toBe(typography.body.fontFamily)
    expect(note.fontFamily).not.toBe(line.fontFamily)
    expect(note.fontSize as number).toBeLessThan(line.fontSize as number)
    expect(line.color).toBe(colors.text.measure)
    expect(note.color).toBe(colors.text.tertiary)
  })

  it('Given a line and a note on the canvas, should raise no card, border or fill', () => {
    const root = rootOf(render())

    expect(root.backgroundColor).toBeUndefined()
    expect(root.borderWidth).toBeUndefined()
    expect(root.borderRadius).toBeUndefined()
    expect(root.padding).toBeUndefined()
  })

  it("Given the You page's axis is centred, should hold both sentences on it and let them grow unclamped", () => {
    for (const text of textsOf(render())) {
      expect(flatten(text.props.style).textAlign).toBe('center')
      expect(text.props.numberOfLines).toBeUndefined()
      expect(text.props.maxFontSizeMultiplier).toBeUndefined()
    }
  })

  it('Given both actions share the offer, should set them side by side on equal measures', () => {
    const tree = render()
    const wrap = choicesWrapOf(tree)
    const choiceWraps = viewsOf(tree).slice(3)

    expect(wrap.flexDirection).toBe('row')
    expect(wrap.gap).toBe(spacing[4])
    expect(choiceWraps).toHaveLength(2)
    expect(choiceWraps.map((choice) => flatten(choice.props.style).flex)).toEqual([1, 1])
  })

  it('Given the questionnaire offer, should use the shared default buttons and no local choice primitive', () => {
    const tree = render()

    expect(choicesOf(tree)).toHaveLength(2)
    expect(tree.root.findAllByType('QuietChoice' as never)).toHaveLength(0)
    expect(tree.root.findAllByType('QuietAction' as never)).toHaveLength(0)
  })

  it('Given accept is the forward action and decline is the alternative, should preserve that hierarchy through shared variants', () => {
    const [accept, decline] = choicesOf(render())

    expect(accept?.props.variant ?? 'primary').toBe('primary')
    expect(decline?.props.variant).toBe('secondary')
    expect(accept?.props.size).toBe('compact')
    expect(decline?.props.size).toBe('compact')
    expect(accept?.props.disabled).toBeUndefined()
    expect(decline?.props.disabled).toBeUndefined()
    expect(accept?.props.loading).toBeUndefined()
    expect(decline?.props.loading).toBeUndefined()
  })

  it('Given the shared button owns the geometry, should use the established rounded-rectangle token', () => {
    expect(sizes.button.height.standard).toBeGreaterThanOrEqual(sizes.touchTarget.min)
    expect(radius.xl).toBe(16)
    expect(radius.xl).not.toBe(radius.full)
  })

  it('Given the accept needs a standalone word, should take the offer key rather than the sentence fragment', () => {
    const accept = choicesOf(render())[0]!

    expect(accept.props.label).toBe('you.questions.offer.accept')
    expect(accept.props.label).not.toBe('you.questions.offer.action')
  })

  it('Given a screen reader reads the accept alone, should keep its self-standing name', () => {
    expect(choicesOf(render())[0]!.props.accessibilityLabel).toBe(
      'you.questions.offer.action.a11y',
    )
  })

  it('Given the decline carries its own word, should need no name beyond it', () => {
    const decline = choicesOf(render())[1]!

    expect(decline.props.label).toBe('you.questions.offer.decline')
    expect(decline.props.accessibilityLabel).toBeUndefined()
  })

  it('Given the decline is pressed, should hand the press straight on without touching the accept', () => {
    const onPress = vi.fn()
    const onDecline = vi.fn()

    choicesOf(render(onPress, onDecline))[1]!.props.onPress()

    expect(onDecline).toHaveBeenCalledTimes(1)
    expect(onPress).not.toHaveBeenCalled()
  })

  it('Given the accept is pressed, should hand the press straight on', () => {
    const onPress = vi.fn()

    choicesOf(render(onPress))[0]!.props.onPress()

    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('Given nothing marks its arrival, should carry no badge, dot, or animation of its own', () => {
    const tree = render()

    expect(tree.root.findAllByType('Animated.View' as never)).toHaveLength(0)
    expect(rootOf(tree).opacity).toBeUndefined()
    expect(rootOf(tree).transform).toBeUndefined()
  })
})
