import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))

vi.mock('react-native-svg', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: mockPrimitive('Svg'),
    Circle: mockPrimitive('Circle'),
    Line: mockPrimitive('Line'),
    Path: mockPrimitive('Path'),
    Rect: mockPrimitive('Rect'),
  }
})

import { ChromeGlyph, type ChromeGlyphName } from './chrome-glyph'

const GLYPH_NAMES = ['back', 'settings', 'chevron'] as const
const V9_NAMES = [
  'open',
  'close',
  'write',
  'reply',
  'unfold',
  'theme',
  'person',
  'place',
  'thread',
  'letter',
  'trash',
  'key',
  'envelope',
  'calendar',
  'clock',
  'lock',
] as const

type RuleProps = { x1: number; x2: number; y1: number; strokeWidth: number }
type KnobProps = { cx: number; cy: number; r: number }

const hostName = (node: TestRenderer.ReactTestInstance): string =>
  typeof node.type === 'string' ? node.type : ''

const render = (
  name: ChromeGlyphName,
  size?: number,
): TestRenderer.ReactTestInstance => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(ChromeGlyph, { name, ...(size ? { size } : {}) }))
  })
  return renderer!.root
}

const propsOf = <T,>(root: TestRenderer.ReactTestInstance, element: string): T[] =>
  root.findAll((node) => hostName(node) === element).map((node) => node.props as T)

describe('[ChromeGlyph]', () => {
  it.each(GLYPH_NAMES)(
    'Given the %s glyph, should paint every element with fill none so no opaque disc sits on a tinted ground',
    (name) => {
      const painted = render(name).findAll((node) => hostName(node) !== '')

      expect(painted.length).toBeGreaterThan(0)
      for (const node of painted) {
        expect(node.props.fill).toBe('none')
      }
    },
  )

  it('Given the settings glyph, should break each rule either side of its knob with a visible gap', () => {
    const root = render('settings')
    const knobs = propsOf<KnobProps>(root, 'Circle')
    const rules = propsOf<RuleProps>(root, 'Line')

    expect(knobs).toHaveLength(2)
    expect(rules).toHaveLength(4)

    for (const knob of knobs) {
      const onRule = rules.filter((rule) => rule.y1 === knob.cy)
      expect(onRule.filter((rule) => rule.x2 < knob.cx)).toHaveLength(1)
      expect(onRule.filter((rule) => rule.x1 > knob.cx)).toHaveLength(1)

      const gaps = onRule.map((rule) => {
        const halfStroke = rule.strokeWidth / 2
        const capEdgeNearestKnob =
          rule.x2 < knob.cx ? rule.x2 + halfStroke : rule.x1 - halfStroke
        return Math.abs(capEdgeNearestKnob - knob.cx) - (knob.r + halfStroke)
      })

      for (const gap of gaps) {
        expect(gap).toBeGreaterThan(0)
      }
    }
  })

  it('Given the settings glyph, should keep both rules spanning the full glyph width', () => {
    const rules = propsOf<RuleProps>(render('settings'), 'Line')

    expect(rules.filter((rule) => rule.x1 === 2)).toHaveLength(2)
    expect(rules.filter((rule) => rule.x2 === 18)).toHaveLength(2)
  })

  it.each(['back', 'settings', 'chevron'] as const)(
    'Given the legacy %s glyph, should keep its 1.3 stroke at any size',
    (name) => {
      const strokes = render(name, 14)
        .findAll((node) => hostName(node) !== '' && node.props.strokeWidth !== undefined)
        .map((node) => node.props.strokeWidth)

      expect(strokes.length).toBeGreaterThan(0)
      expect(new Set(strokes)).toEqual(new Set([1.3]))
    },
  )

  it.each(V9_NAMES)(
    'Given the %s glyph, should draw on the 24 grid with round caps and no fill on its strokes',
    (name) => {
      const root = render(name)
      const svg = root.findAll((node) => hostName(node) === 'Svg')[0]
      const strokes = root.findAll(
        (node) => hostName(node) !== '' && node.props.stroke !== undefined && node.props.stroke !== 'none',
      )

      expect(svg?.props.viewBox).toBe('0 0 24 24')
      expect(strokes.length).toBeGreaterThan(0)
      for (const node of strokes) {
        expect(node.props.fill).toBe('none')
        expect(node.props.strokeLinecap).toBe('round')
        expect(node.props.strokeLinejoin).toBe('round')
      }
    },
  )

  it.each([
    [20, 1.5],
    [14, 1.7],
    [12, 1.9],
  ])('Given a v9 glyph at %s pt, should stroke it at %s', (size, stroke) => {
    const widths = render('close', size)
      .findAll((node) => hostName(node) === 'Path')
      .map((node) => node.props.strokeWidth)

    expect(widths).toEqual([stroke])
  })

  it.each(['theme', 'thread'] as const)(
    'Given the %s glyph, should fill its dots in the ink with no outline',
    (name) => {
      const dots = propsOf<{ fill: string; stroke: string; r: number }>(render(name), 'Circle')

      expect(dots.length).toBeGreaterThan(0)
      for (const dot of dots) {
        expect(dot.stroke).toBe('none')
        expect(dot.fill).not.toBe('none')
      }
    },
  )

  it('Given the thread glyph, should hold three dots inside its bubble', () => {
    expect(propsOf(render('thread'), 'Circle')).toHaveLength(3)
  })
})
