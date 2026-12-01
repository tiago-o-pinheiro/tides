import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { type Models } from '@tides/models'
import { darkColors, duration, easing, lightColors, palettes, sizes, spacing, typography } from '@tides/styleguide'
import { contrastRatio, hexToRgb, relativeLuminanceOf, sourceOverComposite } from '../../../lib/srgb-contrast'

const mocks = vi.hoisted(() => ({
  reduceMotion: false,
  scheme: 'dark' as 'dark' | 'light',
  fadeDuration: vi.fn(),
  fadeEasing: vi.fn(),
}))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, props.children as never)
  return { View: primitive('View'), Text: primitive('Text'), StyleSheet: { create: <T,>(styles: T) => styles } }
})
vi.mock('react-native-reanimated', () => {
  const builder = {
    duration: (value: number) => { mocks.fadeDuration(value); return builder },
    easing: (value: unknown) => { mocks.fadeEasing(value); return builder },
  }
  return {
    default: { View: (props: Record<string, unknown>) => createElement('AnimatedView', props, props.children as never) },
    FadeIn: builder,
    Easing: { bezier: () => (progress: number) => progress },
  }
})
vi.mock('@tides/ui', () => ({
  Button: (props: Record<string, unknown>) => createElement('Button', props),
  Plate: (props: Record<string, unknown>) => createElement('Plate', props, props.children as never),
  ChromeGlyph: (props: Record<string, unknown>) => createElement('ChromeGlyph', props),
}))
vi.mock('../../tides-signature', () => ({
  TidesSignature: (props: Record<string, unknown>) => createElement('TidesSignature', props),
}))
vi.mock('@tides/ui/hooks/use-reduce-motion', () => ({ useReduceMotion: () => mocks.reduceMotion }))
vi.mock('@tides/ui/theme', async () => {
  const { palettes } = await vi.importActual<typeof import('@tides/styleguide')>('@tides/styleguide')
  return {
    useTheme: () => ({ scheme: mocks.scheme, colors: palettes[mocks.scheme] }),
    byScheme: <T,>(build: (colors: unknown) => T) => (scheme: 'dark' | 'light') => build(palettes[scheme]),
  }
})
vi.mock('../../../../../common/hooks/use-capped-line-height', () => ({
  useCappedLineHeight: (height: number) => height,
}))
vi.mock('../../../../language', () => ({ useTranslate: () => (key: string) => key }))

import { ReplyBlock } from './reply-block'

const FIRST: Models.ReplyTurn = {
  id: 'r1', turn: 1, text: 'Necesito otra persona.', answer: 'Necesitas otra persona.',
  answerSource: 'ai', support: false, createdAt: '2026-10-15T20:00:00Z',
}
const SECOND: Models.ReplyTurn = { ...FIRST, id: 'r2', turn: 2, text: 'Antes de la reunión.', answer: 'Queda escrito.', answerSource: 'canned' }

type Props = Parameters<typeof ReplyBlock>[0]
const render = (props: Partial<Props> = {}) => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => { renderer = TestRenderer.create(createElement(ReplyBlock, { replies: [FIRST], canReply: true, support: false, onReply: vi.fn(), ...props })) })
  return renderer
}
const texts = (root: TestRenderer.ReactTestInstance) => root.findAllByType('Text' as never).map((node) => node.props.children)
const flatten = (style: unknown): Record<string, unknown> =>
  (Array.isArray(style) ? style : [style]).reduce((merged, layer) => ({ ...merged, ...(layer ?? {}) }), {})

beforeEach(() => {
  mocks.reduceMotion = false
  mocks.scheme = 'dark'
  mocks.fadeDuration.mockClear()
  mocks.fadeEasing.mockClear()
})

describe('[ReplyBlock]', () => {
  it('Given a turn, should read her words, then the signed Tides echo in a well, then the compact addition', () => {
    const onReply = vi.fn()
    const root = render({ onReply }).root
    expect(texts(root)).toEqual([FIRST.text, FIRST.answer])
    const plate = root.findByType('Plate' as never)
    expect(plate.props.variant).toBe('raised')
    expect(root.findByType('TidesSignature' as never).props).toMatchObject({ label: 'day.reply.signature', breathing: false })
    const order = root.findAll((node) => ['Text', 'TidesSignature', 'Button'].includes(String(node.type)))
      .map((node) => String(node.type) === 'Text' ? node.props.children : String(node.type))
    expect(order).toEqual([FIRST.text, 'TidesSignature', FIRST.answer, 'Button'])
    const action = plate.findByType('Button' as never)
    expect(action.props).toMatchObject({ label: 'day.reply.more', size: 'compact', variant: 'secondary' })
    expect((action.props.leadingGlyph as { props: Record<string, unknown> }).props).toMatchObject({ name: 'write' })
    act(() => action.props.onPress())
    expect(onReply).toHaveBeenCalledWith(2)
  })

  it.each([
    { canReply: false },
    { onReply: undefined },
    { replies: [FIRST, SECOND] },
    { replies: [FIRST, SECOND, { ...SECOND, id: 'r3', turn: 3 }] },
  ])('Given %o, should offer no addition', (props) => {
    expect(render(props).root.findAllByType('Button' as never)).toHaveLength(0)
  })

  it('Given a canned first answer, should still invite the second turn', () => {
    const fallback = { ...FIRST, answer: 'reply.fallback.1', answerSource: 'canned' }
    const root = render({ replies: [fallback] }).root
    expect(texts(root)).toEqual([FIRST.text, fallback.answer])
    expect(root.findByType('Button' as never).props.label).toBe('day.reply.more')
  })

  it('Given turn 1 waiting, should show only the wait line in its Plate with no action', () => {
    const root = render({ replies: [{ ...FIRST, answer: null }] }).root
    expect(texts(root)).toEqual([FIRST.text, 'day.reply.waiting'])
    expect(root.findAllByType('Button' as never)).toHaveLength(0)
    const wait = root.findAllByType('Text' as never)[1]!
    expect(flatten(wait.props.style).color).toBe(palettes.dark.text.secondary)
    expect(root.findByType('AnimatedView' as never).props.entering).toBeUndefined()
    expect(root.findByType('TidesSignature' as never).props.breathing).toBe(true)
  })

  it('Given turn 2, should render the stored close without a wait line or an action', () => {
    const root = render({ replies: [FIRST, SECOND] }).root
    expect(texts(root)).toEqual([FIRST.text, FIRST.answer, SECOND.text, SECOND.answer])
    expect(root.findAllByType('Plate' as never)).toHaveLength(2)
    expect(root.findAllByType('Button' as never)).toHaveLength(0)
  })

  it('Given a turn 2 with no stored answer, should never invent a wait or closing line', () => {
    const root = render({ replies: [FIRST, { ...SECOND, answer: null }] }).root
    expect(texts(root)).toEqual([FIRST.text, FIRST.answer, SECOND.text])
  })

  it.each([{ support: true }, { replies: [{ ...FIRST, support: true }] }, { replies: [] }])(
    'Given %o, should leave no reply section for the day page support treatment', (props) => {
      expect(render(props).toJSON()).toBeNull()
    },
  )

  it('Given either voice, should announce the owner and full text with the body ceiling', () => {
    const lines = render().root.findAllByType('Text' as never)
    expect(lines.map((line) => line.props.accessibilityLabel)).toEqual([
      `day.reply.yours.a11y: ${FIRST.text}`, `day.reply.tides.a11y: ${FIRST.answer}`,
    ])
    for (const line of lines) expect(line.props.maxFontSizeMultiplier).toBe(sizes.fontScaleCeiling.body)
  })

  it('Given an answer, should fade in over 220 ms with gentle deceleration and no translation', () => {
    const root = render().root
    expect(mocks.fadeDuration).toHaveBeenCalledWith(duration.gentle)
    expect(duration.gentle).toBe(220)
    expect(mocks.fadeEasing).toHaveBeenCalledWith(easing.gentle)
    expect(root.findByType('AnimatedView' as never).props.entering).toBeDefined()
    expect(flatten(root.findByType('AnimatedView' as never).props.style).transform).toBeUndefined()
  })

  it('Given a waiting answer that arrives, should replace the wait with the stored answer and invite the addition', () => {
    const renderer = render({ replies: [{ ...FIRST, answer: null }] })
    act(() => renderer.update(createElement(ReplyBlock, { replies: [FIRST], canReply: true, support: false, onReply: vi.fn() })))
    expect(texts(renderer.root)).toEqual([FIRST.text, FIRST.answer])
    expect(renderer.root.findByType('AnimatedView' as never).props.entering).toBeDefined()
    expect(renderer.root.findByType('Button' as never).props.label).toBe('day.reply.more')
  })

  it('Given reduced motion, should skip the fade entirely', () => {
    mocks.reduceMotion = true
    const root = render().root
    expect(mocks.fadeDuration).not.toHaveBeenCalled()
    expect(root.findByType('AnimatedView' as never).props.entering).toBeUndefined()
  })

  it.each(['dark', 'light'] as const)('Given %s, should set her words upright and the echo in the italic voice at the same size', (scheme) => {
    mocks.scheme = scheme
    const root = render({ replies: [FIRST, SECOND] }).root
    const lines = root.findAllByType('Text' as never)
    expect(flatten(lines[0]!.props.style).fontFamily).toBe(typography.reading.fontFamily)
    expect(flatten(lines[1]!.props.style)).toMatchObject({
      fontFamily: typography.voice.fontFamily,
      fontSize: typography.reading.fontSize,
      lineHeight: typography.reading.lineHeight,
      color: palettes[scheme].text.primary,
    })
    expect(root.findAllByType('View' as never).some((node) => flatten(node.props.style).gap === spacing[6])).toBe(true)
  })

  it.each(['dark', 'light'] as const)('Given %s, should paint the well on the kit well surface and never on sage', (scheme) => {
    mocks.scheme = scheme
    const well = render().root.findByType('AnimatedView' as never)
    expect(flatten(well.props.style).backgroundColor).toBe(palettes[scheme].surface.well)
  })
})

const channelsOf = (value: string): readonly [number, number, number, number] => {
  if (value.startsWith('#')) {
    const [r, g, b] = hexToRgb(value)
    return [r, g, b, 1]
  }
  const [r = 0, g = 0, b = 0, a = 1] = value.match(/[\d.]+/g)?.map(Number) ?? []
  return [r, g, b, a]
}

const layerOver = (backdrop: readonly [number, number, number], value: string): readonly [number, number, number] => {
  const [r, g, b, a] = channelsOf(value)
  return sourceOverComposite(backdrop, [r, g, b], a)
}

describe('[ReplyBlock] well contrast', () => {
  it.each([
    ['dark', darkColors],
    ['light', lightColors],
  ] as const)('Given %s, should keep the answer and the waiting ink at 4.5:1 or more on the well over the raised plate', (_scheme, colors) => {
    const raised = layerOver(hexToRgb(colors.background.base), colors.surface.raised)
    const well = layerOver(raised, colors.surface.well)
    const wellLuminance = relativeLuminanceOf(well)

    for (const ink of [colors.text.primary, colors.text.secondary]) {
      expect(contrastRatio(relativeLuminanceOf(layerOver(well, ink)), wellLuminance)).toBeGreaterThanOrEqual(4.5)
    }
  })
})
