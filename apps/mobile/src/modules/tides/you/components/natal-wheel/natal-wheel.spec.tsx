import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { colors, natalWheel as wheel } from '@tides/styleguide'
import { alpha } from '@tides/utils'

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    StyleSheet: {
      create: (styles: unknown) => styles,
      absoluteFillObject: {},
    },
    Platform: { OS: 'ios', select: (spec: Record<string, unknown>) => spec.ios },
  }
})

vi.mock('react-native-reanimated', () => ({
  Easing: {
    bezier: () => (progress: number) => progress,
    out: (fn: unknown) => fn,
    inOut: (fn: unknown) => fn,
    linear: (progress: number) => progress,
    cubic: (progress: number) => progress,
  },
}))

vi.mock('react-native-svg', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    default: primitive('Svg'),
    Circle: primitive('Circle'),
    Line: primitive('Line'),
  }
})

vi.mock('@tides/ui', () => ({
  Glyph: (props: Record<string, unknown>) => createElement('Glyph', props),
}))

import { NatalWheel } from './natal-wheel'
import { type NatalWheelModel } from './lib/wheel-model'

const CUSPS: readonly number[] = [
  255.75, 288.4, 320.9, 349.3, 15.6, 44.2, 75.75, 108.4, 140.9, 169.3, 195.6,
  224.2,
]

const INTERMEDIATE_CUSPS: readonly number[] = [
  288.4, 320.9, 15.6, 44.2, 108.4, 140.9, 195.6, 224.2,
]

const TROMSO_CUSPS: readonly number[] = [
  12.4, 40.1, 43.3, 111.1, 150, 175, 192.4, 220.1, 223.3, 291.1, 340, 5,
]

const MODEL: NatalWheelModel = {
  ascendant: 255.75,
  midheaven: 169.3,
  houseCusps: CUSPS,
  bodies: [
    { key: 'sun', longitude: 114.2 },
    { key: 'moon', longitude: 240.5 },
    { key: 'mercury', longitude: 112.4 },
  ],
}

const UNDRAWN: NatalWheelModel = {
  ascendant: null,
  midheaven: null,
  houseCusps: null,
  bodies: [],
}

const render = (props: Parameters<typeof NatalWheel>[0]) => {
  let tree: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    tree = TestRenderer.create(createElement(NatalWheel, props))
  })
  if (!tree) throw new Error('NatalWheel did not render')
  return tree as TestRenderer.ReactTestRenderer
}

const countOf = (tree: TestRenderer.ReactTestRenderer, type: string) =>
  tree.root.findAllByType(type as never).length

type RenderedLine = { x1: number; y1: number; x2: number; y2: number; stroke: string }

const linesOf = (tree: TestRenderer.ReactTestRenderer): RenderedLine[] =>
  tree.root
    .findAllByType('Line' as never)
    .map((node) => node.props as RenderedLine)

const radiusOf = (x: number, y: number, centre: number) =>
  Math.hypot(x - centre, y - centre)

const spokesOf = (tree: TestRenderer.ReactTestRenderer, size: number) => {
  const centre = size / 2
  const inner = centre * wheel.radiusFraction.houseCusp.inner
  return linesOf(tree).filter(
    (line) => Math.abs(radiusOf(line.x1, line.y1, centre) - inner) < 0.001,
  )
}

const longitudeOf = (
  line: RenderedLine,
  size: number,
  orientation: number,
): number => {
  const centre = size / 2
  const theta =
    (Math.atan2(line.y1 - centre, line.x1 - centre) * 180) / Math.PI
  return (((orientation + 180 - theta) % 360) + 360) % 360
}

describe('[NatalWheel] mini', () => {
  it('Given the door’s thumb, should draw three rings, twelve boundaries, two axes and one dot per body', () => {
    const tree = render({ model: MODEL, size: 64, variant: 'mini' })

    expect(countOf(tree, 'Circle')).toBe(3 + MODEL.bodies.length)
    expect(countOf(tree, 'Line')).toBe(12 + 2)
  })

  it('Given a thumb is a drawing, should carry no glyphs and no axis lettering', () => {
    const tree = render({ model: MODEL, size: 64, variant: 'mini' })

    expect(countOf(tree, 'Glyph')).toBe(0)
    expect(countOf(tree, 'Text')).toBe(0)
  })

  it('Given nothing to draw yet, should still hold the frame rather than an empty box', () => {
    const tree = render({ model: UNDRAWN, size: 64, variant: 'mini' })

    expect(countOf(tree, 'Circle')).toBe(3)
    expect(countOf(tree, 'Line')).toBe(12)
  })
})

describe('[NatalWheel] full', () => {
  it('Given the birth-sky screen, should name every body and every sign in the app’s own glyph family', () => {
    const tree = render({ model: MODEL, size: 297, variant: 'full' })

    expect(countOf(tree, 'Glyph')).toBe(12 + MODEL.bodies.length)
  })

  it('Given both angles, should letter them and letter nothing else', () => {
    const marks = render({ model: MODEL, size: 297, variant: 'full' })
      .root.findAllByType('Text' as never)
      .map((node) => node.props.children)

    expect(marks).toEqual(['AC', 'MC'])
  })

  it('Given a birth time the reader never gave, should letter no angle it cannot place', () => {
    const tree = render({ model: UNDRAWN, size: 297, variant: 'full' })

    expect(tree.root.findAllByType('Text' as never)).toHaveLength(0)
    expect(countOf(tree, 'Line')).toBe(12)
  })

  it('Given the wheel is a drawing, should not let Dynamic Type move its lettering', () => {
    const label = render({ model: MODEL, size: 297, variant: 'full' })
      .root.findAllByType('Text' as never)[0]

    expect(label?.props.allowFontScaling).toBe(false)
  })

  it('Given the ascendant seats the wheel, should place its axis mark at screen-left', () => {
    const size = 200
    const marks = render({ model: MODEL, size, variant: 'full' })
      .root.findAllByType('View' as never)
      .filter((node) => node.props.children?.props?.children === 'AC')

    const seat = (marks[0]?.props.style as Array<Record<string, number>>)?.[1]
    const centre = size / 2
    const radius = centre * wheel.radiusFraction.axisMark

    expect(Math.round((seat?.left ?? 0) + wheel.axisMarkSlot / 2)).toBe(
      Math.round(centre - radius),
    )
  })
})

describe('[NatalWheel] accessibility', () => {
  it('Given a label, should speak the wheel once rather than every mark on it', () => {
    const host = render({
      model: MODEL,
      size: 297,
      variant: 'full',
      accessibilityLabel: 'Your natal chart.',
    }).root.findAllByType('View' as never)[0]

    expect(host?.props.accessible).toBe(true)
    expect(host?.props.accessibilityRole).toBe('image')
    expect(host?.props.accessibilityLabel).toBe('Your natal chart.')
  })

  it('Given no label, should stay silent rather than announce an unnamed image', () => {
    const host = render({ model: MODEL, size: 64, variant: 'mini' }).root.findAllByType(
      'View' as never,
    )[0]

    expect(host?.props.accessible).toBe(false)
    expect(host?.props.accessibilityLabel).toBeUndefined()
  })
})

describe('[NatalWheel] house frame', () => {
  const SIZE = 297

  it('Given twelve Placidus cusps, should draw the eight intermediate spokes where the bodies would sit', () => {
    const spokes = spokesOf(render({ model: MODEL, size: SIZE, variant: 'full' }), SIZE)

    expect(spokes).toHaveLength(8)
    expect(
      spokes
        .map((line) => longitudeOf(line, SIZE, MODEL.ascendant ?? 0))
        .map((longitude) => Math.round(longitude * 10) / 10),
    ).toEqual(INTERMEDIATE_CUSPS)
  })

  it('Given the frame answers to the angles, should never spoke cusps one, four, seven or ten', () => {
    const drawn = spokesOf(
      render({ model: MODEL, size: SIZE, variant: 'full' }),
      SIZE,
    ).map((line) => longitudeOf(line, SIZE, MODEL.ascendant ?? 0))

    for (const angular of [CUSPS[0], CUSPS[3], CUSPS[6], CUSPS[9]]) {
      expect(
        drawn.some((longitude) => Math.abs(longitude - (angular ?? 0)) < 1),
      ).toBe(false)
    }
  })

  it('Given the wheel orients on the ascendant, should land cusp one at screen-left', () => {
    const centre = SIZE / 2
    const chords = linesOf(render({ model: MODEL, size: SIZE, variant: 'full' })).filter(
      (line) =>
        Math.abs(
          radiusOf(line.x1, line.y1, centre) - centre * wheel.axisHalfLength,
        ) < 0.001 &&
        Math.abs(
          radiusOf(line.x2, line.y2, centre) - centre * wheel.axisHalfLength,
        ) < 0.001,
    )
    const ascendantChord = chords.find(
      (line) => Math.abs(line.y2 - centre) < 0.001,
    )

    expect(ascendantChord?.x2).toBeCloseTo(centre - centre * wheel.axisHalfLength, 6)
  })

  it('Given a spoke, should span the clear centre disc out to the zodiac ring at the frame’s ink', () => {
    const centre = SIZE / 2
    const spoke = spokesOf(render({ model: MODEL, size: SIZE, variant: 'full' }), SIZE)[0]

    expect(radiusOf(spoke?.x1 ?? 0, spoke?.y1 ?? 0, centre)).toBeCloseTo(
      centre * wheel.radiusFraction.houseCusp.inner,
      6,
    )
    expect(radiusOf(spoke?.x2 ?? 0, spoke?.y2 ?? 0, centre)).toBeCloseTo(
      centre * wheel.radiusFraction.houseCusp.outer,
      6,
    )
    expect(spoke?.stroke).toBe(alpha(colors.text.primary, wheel.ink.houseCusp))
  })

  it('Given a Nordic chart whose houses crowd, should draw both of a pair under five degrees apart', () => {
    const model: NatalWheelModel = {
      ...MODEL,
      ascendant: 12.4,
      midheaven: 291.1,
      houseCusps: TROMSO_CUSPS,
    }
    const drawn = spokesOf(render({ model, size: SIZE, variant: 'full' }), SIZE)
      .map((line) => longitudeOf(line, SIZE, 12.4))
      .map((longitude) => Math.round(longitude * 10) / 10)

    expect(drawn).toHaveLength(8)
    expect(drawn).toContain(40.1)
    expect(drawn).toContain(43.3)
  })

  it('Given a chart that never yielded its cusps, should draw no frame and say nothing about it', () => {
    const tree = render({
      model: { ...MODEL, houseCusps: null },
      size: SIZE,
      variant: 'full',
    })

    expect(spokesOf(tree, SIZE)).toHaveLength(0)
    expect(countOf(tree, 'Line')).toBe(12 + 2)
    expect(
      tree.root.findAllByType('Text' as never).map((node) => node.props.children),
    ).toEqual(['AC', 'MC'])
  })

  it('Given the door’s thumb is a glyph of the wheel, should keep the frame off it', () => {
    expect(spokesOf(render({ model: MODEL, size: 64, variant: 'mini' }), 64)).toHaveLength(0)
  })
})
