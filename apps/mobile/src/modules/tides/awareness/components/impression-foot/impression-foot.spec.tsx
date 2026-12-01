import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, createRef, type ReactNode } from 'react'
import { type View } from 'react-native'
import TestRenderer, { act } from 'react-test-renderer'
import { type MoonPhase as TonightMoon } from '@tides/astro'
import { sizes, typography } from '@tides/styleguide'
import { type FootRow } from '../../lib/foot-row'

const env = vi.hoisted(() => ({ fontScale: 1 }))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    StyleSheet: { create: (styles: unknown) => styles },
    Platform: { OS: 'ios' },
    useWindowDimensions: () => ({ width: 390, height: 844, scale: 3, fontScale: env.fontScale }),
  }
})
vi.mock('../../../../../common/components/moon-phase', () => ({
  MoonPhase: (props: Record<string, unknown>) => createElement('MoonPhase', props),
}))
vi.mock('react-native-reanimated', () => {
  const chain = (): Record<string, unknown> => {
    const node: Record<string, unknown> = {}
    node.duration = () => node
    node.easing = () => node
    return node
  }
  return {
    default: {
      View: (props: Record<string, unknown>) =>
        createElement('AnimatedView', props, (props as { children?: ReactNode }).children),
    },
    FadeIn: chain(),
    FadeOut: chain(),
    Easing: { bezier: () => (progress: number) => progress },
  }
})
vi.mock('../../../../../common/hooks/use-reduce-motion', () => ({ useReduceMotion: () => false }))
vi.mock('../../../../../common/hooks/use-capped-line-height', () => ({
  useCappedLineHeight: (lineHeight: number) => lineHeight,
}))
vi.mock('../../../../language', () => ({ useTranslate: () => (id: string) => id }))
vi.mock('@tides/ui', () => ({
  Button: (props: Record<string, unknown>) => createElement('Button', props),
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
}))

import { ImpressionFoot } from './impression-foot'

const handlers = () => ({ answer: vi.fn(), undo: vi.fn(), takeBack: vi.fn() })

const FIRST_QUARTER: TonightMoon = { phase: 'firstQuarter', illumination: 0.52, age: 7.6, waxing: true }
const EVIDENCE = 'from 9 check-ins, within one moon'

const render = (
  row: FootRow,
  evidence = EVIDENCE,
  moon: TonightMoon | null = FIRST_QUARTER,
  look?: 'links' | 'buttons',
) => {
  const given = handlers()
  let tree: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    tree = TestRenderer.create(
      createElement(ImpressionFoot, { evidence, moon, row, handlers: given, undoAreaRef: createRef<View>(), ...(look ? { look } : {}) }),
    )
  })
  const rendered = tree as unknown as TestRenderer.ReactTestRenderer
  const actions = () => rendered.root.findAllByType('QuietAction' as never)
  return { given, rendered, actions }
}

const flatStyle = (style: unknown): Record<string, unknown> =>
  Object.assign({}, ...[style].flat(Infinity).filter(Boolean))

const glyphHolderOf = (rendered: TestRenderer.ReactTestRenderer) =>
  rendered.root.find(
    (node) => String(node.type) === 'View' && node.props.accessibilityElementsHidden === true,
  )

const evidenceRowOf = (rendered: TestRenderer.ReactTestRenderer) =>
  rendered.root.find(
    (node) => String(node.type) === 'View' && flatStyle(node.props.style).flexDirection === 'row',
  )

describe('[ImpressionFoot]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    env.fontScale = 1
  })

  it('Given the choices, should read the evidence line then Sounds like me and Not really, both in pencil', () => {
    const { rendered, actions } = render('choices')

    expect(rendered.root.findAllByType('Text' as never)[0]?.props.children).toBe(EVIDENCE)
    expect(actions().map((node) => node.props.label)).toEqual([
      'awareness.action.confirm',
      'awareness.action.reject',
    ])
    expect(actions().every((node) => node.props.selected === false)).toBe(true)
    expect(actions().every((node) => node.props.scale === 'chrome' && node.props.tone === 'secondary')).toBe(true)
  })

  it('Given the buttons look and the choices, should draw two equal secondary compact buttons and no links', () => {
    const { rendered, given } = render('choices', EVIDENCE, null, 'buttons')
    const buttons = rendered.root.findAllByType('Button' as never)

    expect(rendered.root.findAllByType('QuietAction' as never)).toHaveLength(0)
    expect(buttons.map((node) => node.props.label)).toEqual(['awareness.action.confirm', 'awareness.action.reject'])
    expect(buttons.every((node) => node.props.size === 'compact' && node.props.variant === 'secondary' && node.props.selected === false)).toBe(true)
    act(() => buttons[0]!.props.onPress())
    act(() => buttons[1]!.props.onPress())
    expect(given.answer.mock.calls).toEqual([['confirm'], ['reject']])
  })

  it('Given the buttons look and a confirmed answer, should mark only that button selected and let it take the answer back', () => {
    const { rendered, given } = render('answered-confirmed', EVIDENCE, null, 'buttons')
    const [confirm, reject] = rendered.root.findAllByType('Button' as never)

    expect(confirm!.props).toMatchObject({ selected: true, variant: 'primary' })
    expect(reject!.props).toMatchObject({ selected: false, variant: 'secondary' })
    act(() => confirm!.props.onPress())
    expect(given.takeBack).toHaveBeenCalledTimes(1)
  })

  it('Given the buttons look and the ack, should keep the Undo bar and draw no answer buttons', () => {
    const { rendered } = render('ack-confirmed', EVIDENCE, null, 'buttons')

    expect(rendered.root.findAllByType('Button' as never)).toHaveLength(0)
    expect(rendered.root.findAllByType('QuietAction' as never)).toHaveLength(1)
  })

  it('Given no evidence, should draw no row at all, glyph included', () => {
    const { rendered } = render('choices', '')

    expect(rendered.root.findAllByType('Text' as never)).toHaveLength(0)
    expect(rendered.root.findAllByType('MoonPhase' as never)).toHaveLength(0)
  })

  it('Given tonight’s moon, should lead the evidence with it at the inline size', () => {
    const { rendered } = render('choices')
    const glyph = rendered.root.findByType('MoonPhase' as never)
    const rowOrder = evidenceRowOf(rendered)
      .findAll((node) => String(node.type) === 'MoonPhase' || String(node.type) === 'Text')
      .map((node) => (String(node.type) === 'Text' ? node.props.children : String(node.type)))

    expect(glyph.props).toMatchObject({
      size: sizes.glyph.moonInline,
      phase: 'firstQuarter',
      illumination: 0.52,
      waxing: true,
    })
    expect(rowOrder).toEqual(['MoonPhase', EVIDENCE])
  })

  it('Given a degraded sky, should let the evidence stand alone', () => {
    const { rendered } = render('choices', EVIDENCE, null)

    expect(rendered.root.findAllByType('MoonPhase' as never)).toHaveLength(0)
    expect(rendered.root.findAllByType('Text' as never)[0]?.props.children).toBe(EVIDENCE)
  })

  it('Given the glyph, should hide it from assistive tech so only the words are read', () => {
    const { rendered } = render('choices')
    const holder = glyphHolderOf(rendered)

    expect(holder.findAllByType('MoonPhase' as never)).toHaveLength(1)
    expect(holder.props.importantForAccessibility).toBe('no-hide-descendants')
  })

  it.each([1, 1.3, 2])('Given font scale %s, should centre the glyph on the first rendered line', (fontScale) => {
    env.fontScale = fontScale
    const offset = flatStyle(glyphHolderOf(render('choices').rendered).props.style).marginTop as number
    const firstLine = typography.label.lineHeight * Math.min(fontScale, sizes.button.labelFontScaleCeiling)

    expect(offset * 2 + sizes.glyph.moonInline).toBeCloseTo(firstLine)
  })

  it('Given a tap on each answer, should send the matching verdict', () => {
    const { given, actions } = render('choices')

    actions()[0]?.props.onPress()
    actions()[1]?.props.onPress()

    expect(given.answer.mock.calls).toEqual([['confirm'], ['reject']])
  })

  it('Given the ack after Sounds like me, should say Then it stays with Undo and no answers', () => {
    const { rendered, actions, given } = render('ack-confirmed')

    expect(
      rendered.root.findAllByType('Text' as never).some((node) => node.props.children === 'awareness.ack.confirmed'),
    ).toBe(true)
    expect(actions().map((node) => node.props.label)).toEqual(['awareness.action.undo'])
    actions()[0]?.props.onPress()
    expect(given.undo).toHaveBeenCalledTimes(1)
  })

  it('Given the ack, should stack the note above Undo in a centred column', () => {
    const { rendered } = render('ack-rejected')
    const line = rendered.root.find(
      (node) => String(node.type) === 'AnimatedView' && flatStyle(node.props.style).flexDirection === 'column',
    )
    const children = line.children.map((child) => (typeof child === 'string' ? child : child.props.children === 'awareness.ack.rejected' ? 'note' : 'undo'))

    expect(flatStyle(line.props.style)).toMatchObject({ flexDirection: 'column', alignItems: 'center' })
    expect(flatStyle(line.props.style).flexWrap).toBeUndefined()
    expect(children).toEqual(['note', 'undo'])
    expect(line.findAllByType('QuietAction' as never)).toHaveLength(1)
  })

  it('Given the ack after Not really, should say it is set aside', () => {
    const { rendered } = render('ack-rejected')

    expect(
      rendered.root.findAllByType('Text' as never).some((node) => node.props.children === 'awareness.ack.rejected'),
    ).toBe(true)
  })

  it('Given the answered row after Sounds like me, should ink only that answer and let it take itself back', () => {
    const { actions, given } = render('answered-confirmed')

    expect(actions().map((node) => node.props.selected)).toEqual([true, false])
    expect(actions()[0]?.props.accessibilityHint).toBe('awareness.action.undo.a11y')
    actions()[0]?.props.onPress()
    expect(given.takeBack).toHaveBeenCalledTimes(1)
    expect(given.answer).not.toHaveBeenCalled()
  })

  it('Given the answered row, should let the other answer change it', () => {
    const { actions, given } = render('answered-confirmed')

    actions()[1]?.props.onPress()

    expect(given.answer).toHaveBeenCalledWith('reject')
    expect(actions()[1]?.props.accessibilityHint).toBe('awareness.action.reject.a11y')
  })

  it('Given the answered row after Not really, should ink that answer instead', () => {
    const { actions, given } = render('answered-rejected')

    expect(actions().map((node) => node.props.selected)).toEqual([false, true])
    actions()[1]?.props.onPress()
    expect(given.takeBack).toHaveBeenCalledTimes(1)
  })

  it('Given Echoes after the ack, should empty the slot but keep the evidence line', () => {
    const { rendered, actions } = render('empty')

    expect(actions()).toHaveLength(0)
    expect(rendered.root.findAllByType('Text' as never)).toHaveLength(1)
  })
})
