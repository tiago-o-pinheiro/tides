import { describe, expect, it, vi } from 'vitest'
import type { ReactElement } from 'react'

vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t: number) => t } }))

vi.mock('react-native-android-widget', () => ({
  FlexWidget: 'FlexWidget',
  SvgWidget: 'SvgWidget',
  TextWidget: 'TextWidget',
}))

vi.mock('react-native-svg', () => ({
  default: () => null,
  Circle: () => null,
  Defs: () => null,
  Mask: () => null,
  Path: () => null,
  RadialGradient: () => null,
  Rect: () => null,
  Stop: () => null,
}))

import { widget } from '@tides/styleguide'
import type { SupportedLocale } from '@tides/translations'
import type { WidgetContent } from '../../resolve-widget-content'
import type { WidgetSize } from '../../resolve-widget-size'
import { SKY_WIDGET_TAP_DESTINATION } from '../../sky-widget-config'
import { skyWidgetRowChrome } from '../sky-widget-row'
import { skyWidgetSmallChrome } from '../sky-widget-small'
import { SkyWidget, type SkyWidgetProps } from './sky-widget'

type Node = ReactElement<Record<string, unknown>, string>

const LONG = 'Marte entra hoy en Capricornio, mismo fuego, otro suelo.'
const SHORT = 'La luna cruza Piscis.'

const CONTENT: WidgetContent = {
  moon: { known: true, illumination: 0.3, waxing: true },
  text: { phaseName: 'Luna creciente', whisper: LONG },
  glowMoodIdx: null,
  southern: false,
}

const CELLS: Record<WidgetSize, { width: number; height: number }> = {
  small: { width: 170, height: 170 },
  medium: { width: 250, height: 110 },
  large: { width: 250, height: 180 },
}

const render = (
  size: WidgetSize,
  overrides: Partial<SkyWidgetProps> = {},
): Node =>
  SkyWidget({
    content: CONTENT,
    size,
    width: CELLS[size].width,
    height: CELLS[size].height,
    locale: 'es',
    fontScale: 1,
    ...overrides,
  }) as Node

const flatten = (node: unknown, sink: Node[]): Node[] => {
  if (Array.isArray(node)) {
    for (const child of node) flatten(child, sink)
    return sink
  }
  if (node === null || typeof node !== 'object') return sink
  const element = node as ReactElement<Record<string, unknown>>
  if (typeof element.type === 'function') {
    return flatten((element.type as (props: unknown) => unknown)(element.props), sink)
  }
  if (typeof element.type !== 'string') return sink
  sink.push(element as Node)
  return flatten(element.props.children, sink)
}

const nodesOf = (node: Node): Node[] => flatten(node, [])

const textNodes = (node: Node): Node[] =>
  nodesOf(node).filter((child) => child.type === 'TextWidget')

const flexNodes = (node: Node): Node[] =>
  nodesOf(node).filter((child) => child.type === 'FlexWidget')

const svgNode = (node: Node): Node => nodesOf(node).find((child) => child.type === 'SvgWidget')!

const styleOf = (node: Node): Record<string, number> =>
  (node.props.style ?? {}) as Record<string, number>

type Lineage = { node: Node; ancestors: Node[] }

const descend = (node: unknown, ancestors: Node[], sink: Lineage[]): Lineage[] => {
  if (Array.isArray(node)) {
    for (const child of node) descend(child, ancestors, sink)
    return sink
  }
  if (node === null || typeof node !== 'object') return sink
  const element = node as ReactElement<Record<string, unknown>>
  if (typeof element.type === 'function') {
    return descend((element.type as (props: unknown) => unknown)(element.props), ancestors, sink)
  }
  if (typeof element.type !== 'string') return sink
  const self = element as Node
  sink.push({ node: self, ancestors })
  return descend(self.props.children, [...ancestors, self], sink)
}

const lineages = (node: Node): Lineage[] => descend(node, [], [])

const SIDES = ['left', 'top', 'right', 'bottom'] as const

type Side = (typeof SIDES)[number]

const edgesOf = (node: Node, prefix: 'margin' | 'padding'): Record<Side, number> => {
  const style = styleOf(node)
  const all = style[prefix] ?? 0
  const horizontal = style[`${prefix}Horizontal`] ?? all
  const vertical = style[`${prefix}Vertical`] ?? all

  return {
    left: style[`${prefix}Left`] ?? horizontal,
    right: style[`${prefix}Right`] ?? horizontal,
    top: style[`${prefix}Top`] ?? vertical,
    bottom: style[`${prefix}Bottom`] ?? vertical,
  }
}

/** The canvas carries the halo one plate inset past the disc on every side, at every glyph size. */
const OVERHANG = widget.sky.padding

describe('[SkyWidget] surface', () => {
  it('Given any size, should fill with the flat plate at the locked opacity and carry no gradient', () => {
    for (const size of ['small', 'medium', 'large'] as const) {
      const style = render(size).props.style as Record<string, unknown>

      expect(style.backgroundColor).toBe(`rgba(15, 21, 25, ${widget.surface.fillOpacity})`)
      expect(style.backgroundGradient).toBeUndefined()
      expect(style.borderRadius).toBe(widget.cornerRadiusFallbackDp)
    }
  })

  it('Given the plate opacity, should never sit under the floor below which the wallpaper reads through', () => {
    expect(widget.surface.fillOpacity).toBeGreaterThanOrEqual(widget.surface.fillOpacityFloor)
  })

  it('Given a tap anywhere on the card, should open Today', () => {
    const tree = render('medium')

    expect(tree.props.clickAction).toBe('OPEN_URI')
    expect(tree.props.clickActionData).toEqual({ uri: SKY_WIDGET_TAP_DESTINATION })
  })

  it('Given the root, should carry the composed label with the illuminated fraction, announced and never drawn', () => {
    expect(render('medium').props.accessibilityLabel).toBe(
      `Luna creciente, 30% iluminada. ${LONG}`,
    )
  })
})

describe('[SkyWidget] the eyebrow is gone', () => {
  it('Given any size, should render exactly one text node — the whisper, with no phase name or sign above it', () => {
    for (const size of ['small', 'medium', 'large'] as const) {
      const texts = textNodes(render(size))

      expect(texts).toHaveLength(1)
      expect(texts[0]!.props.text).not.toBe('Luna creciente')
    }
  })

  it('Given any size, should draw the phase name nowhere — it survives only in the a11y string', () => {
    for (const size of ['small', 'medium', 'large'] as const) {
      const drawn = textNodes(render(size)).map((node) => node.props.text as string)

      expect(drawn.join(' ')).not.toContain('Luna creciente')
      expect(drawn.join(' ')).not.toContain('LUNA CRECIENTE')
    }
  })
})

describe('[SkyWidget] whisper selection', () => {
  it('Given any size, should set the day’s own whisper unmodified — there is no second, shorter string', () => {
    for (const size of ['small', 'medium', 'large'] as const) {
      expect(textNodes(render(size))[0]!.props.text).toBe(LONG)
    }
  })

  it('Given a shorter whisper in the same cell, should set it at the same size — the type follows the cell, never the day', () => {
    const styleOf = (whisper: string) =>
      (
        textNodes(
          render('medium', { content: { ...CONTENT, text: { phaseName: null, whisper } } }),
        )[0]!.props.style as Record<string, number>
      ).fontSize

    expect(styleOf(SHORT)).toBe(styleOf(LONG))
    expect(styleOf(SHORT)).toBe(widget.whisper.medium.maxFontSize)
  })
})

describe('[SkyWidget] whisper type', () => {
  it('Given each size, should hold the locked line budget and the 15sp floor', () => {
    const budgets = {
      small: widget.whisper.small,
      medium: widget.whisper.medium,
      large: widget.whisper.large,
    } as const

    for (const size of ['small', 'medium', 'large'] as const) {
      const style = textNodes(render(size))[0]!.props.style as Record<string, number>

      expect(textNodes(render(size))[0]!.props.maxLines).toBe(budgets[size].maxLines)
      expect(style.fontSize).toBeGreaterThanOrEqual(widget.whisper.minFontSize)
      expect(style.fontSize).toBeLessThanOrEqual(budgets[size].maxFontSize)
      expect(style.lineHeight).toBe(Math.round(style.fontSize! * widget.whisper.lineHeightRatio))
    }
  })

  it('Given the library autosize floor is a hardcoded 1sp, should pass a fixed size instead of asking for it', () => {
    const style = textNodes(render('medium'))[0]!.props.style as Record<string, unknown>

    expect(style.adjustsFontSizeToFit).toBeUndefined()
    expect(textNodes(render('medium'))[0]!.props.allowFontScaling).toBe(false)
  })

  it('Given the whisper, should read in the shipped italic-light face at 90% cream', () => {
    const style = textNodes(render('medium'))[0]!.props.style as Record<string, unknown>

    expect(style.fontFamily).toBe('CormorantGaramond-Italic-Light')
    expect(style.color).toBe(`rgba(236, 232, 223, ${widget.whisper.ink})`)
  })

  it('Given the wide sizes are a page and the 2x2 a column, should left-align one and centre the other', () => {
    expect((textNodes(render('medium'))[0]!.props.style as Record<string, string>).textAlign).toBe(
      'left',
    )
    expect((textNodes(render('large'))[0]!.props.style as Record<string, string>).textAlign).toBe(
      'left',
    )
    expect((textNodes(render('small'))[0]!.props.style as Record<string, string>).textAlign).toBe(
      'center',
    )
  })
})

describe('[SkyWidget] glyph', () => {
  it('Given each size, should draw the locked glyph diameter on a canvas one plate inset wider on every side', () => {
    for (const size of ['small', 'medium', 'large'] as const) {
      const style = styleOf(svgNode(render(size)))

      expect(style.width).toBe(widget.sky.glyphSize[size] + 2 * OVERHANG)
      expect(style.height).toBe(widget.sky.glyphSize[size] + 2 * OVERHANG)
    }
  })

  it('Given the plate inset now rides on the glyph margin, should seat the disc exactly where a padded parent seated it', () => {
    for (const variant of ['medium', 'large'] as const) {
      const style = styleOf(svgNode(render(variant)))

      expect(style.marginLeft! + OVERHANG).toBe(widget.sky.padding)
      expect(style.marginTop! + OVERHANG).toBe(0)
      expect(style.marginRight).toBe(-OVERHANG)
      expect(style.marginBottom).toBe(-OVERHANG)
    }

    const column = styleOf(svgNode(render('small')))

    expect(column.marginTop! + OVERHANG).toBe(widget.sky.padding)
    expect(column.marginLeft).toBe(-OVERHANG)
    expect(column.marginRight).toBe(-OVERHANG)
    expect(column.marginBottom).toBe(-OVERHANG)
  })

  it('Given a mood glow arrives, should leave the glyph canvas and its margins byte-identical', () => {
    for (const size of ['small', 'medium', 'large'] as const) {
      const idle = svgNode(render(size)).props.style
      const held = svgNode(render(size, { content: { ...CONTENT, glowMoodIdx: 2 } })).props.style

      expect(held).toEqual(idle)
    }
  })
})

describe('[SkyWidget] the halo', () => {
  it('Given a canvas that bleeds past its own box, should meet no padded ancestor — a ViewGroup clips its children to its padding rect, so an inset held as padding severs the halo flush with the disc instead of letting it reach the plate edge', () => {
    const scenes: WidgetContent[] = [
      CONTENT,
      { ...CONTENT, glowMoodIdx: 2 },
      { ...CONTENT, text: null },
    ]

    for (const size of ['small', 'medium', 'large'] as const) {
      for (const content of scenes) {
        for (const { node, ancestors } of lineages(render(size, { content }))) {
          const bleed = edgesOf(node, 'margin')

          for (const side of SIDES) {
            if (bleed[side] >= 0) continue

            const clip = ancestors.reduce(
              (total, ancestor) => total + edgesOf(ancestor, 'padding')[side],
              0,
            )

            expect(clip, `${size} · ${node.type} · ${side}`).toBe(0)
          }
        }
      }
    }
  })

  it('Given the row, should consume exactly the horizontal and vertical chrome the whisper was fitted against', () => {
    for (const variant of ['medium', 'large'] as const) {
      const tree = render(variant)
      const moon = styleOf(svgNode(tree))
      const gap = styleOf(flexNodes(tree).find((node) => styleOf(node).height === 1)!)
      const column = styleOf(flexNodes(tree).find((node) => styleOf(node).flex === 1)!)

      expect(
        moon.marginLeft! + moon.width! + moon.marginRight! + gap.width! + column.marginRight!,
      ).toBe(skyWidgetRowChrome(variant).horizontal)
      expect(2 * column.marginVertical!).toBe(skyWidgetRowChrome(variant).vertical)
    }
  })

  it('Given the column, should consume exactly the horizontal and vertical chrome the whisper was fitted against', () => {
    const tree = render('small')
    const moon = styleOf(svgNode(tree))
    const gap = styleOf(flexNodes(tree).find((node) => styleOf(node).width === 1)!)
    const whisper = styleOf(textNodes(tree)[0]!)

    expect(
      moon.marginTop! + moon.height! + moon.marginBottom! + gap.height! + whisper.marginBottom!,
    ).toBe(skyWidgetSmallChrome.vertical)
    expect(2 * whisper.marginHorizontal!).toBe(skyWidgetSmallChrome.horizontal)
  })
})

describe('[SkyWidget] hemisphere', () => {
  const litSweepOf = (tree: Node): string =>
    (svgNode(tree).props.svg as string).match(/A [\d.]+,[\d.]+ 0 0 (\d)/)![1] as string

  it('Given a Spanish locale and a southern latitude, should draw the southern limb', () => {
    const tree = render('medium', {
      locale: 'es',
      content: { ...CONTENT, southern: true },
    })

    expect(litSweepOf(tree)).toBe('0')
  })

  it('Given a Portuguese locale and a northern latitude, should draw the northern limb', () => {
    const tree = render('medium', {
      locale: 'pt-br' as SupportedLocale,
      content: { ...CONTENT, southern: false },
    })

    expect(litSweepOf(tree)).toBe('1')
  })

  it('Given the same latitude under two different locales, should draw the identical glyph', () => {
    const spanish = svgNode(render('medium', { locale: 'es' })).props.svg
    const portuguese = svgNode(render('medium', { locale: 'pt-br' as SupportedLocale })).props.svg

    expect(portuguese).toBe(spanish)
  })
})

describe('[SkyWidget] textless', () => {
  it('Given no whisper for the day, should promote the glyph alone and render no text node', () => {
    const tree = render('medium', { content: { ...CONTENT, text: null } })

    expect(textNodes(tree)).toHaveLength(0)
    expect((svgNode(tree).props.style as Record<string, number>).width).toBe(
      widget.moonSize.textlessMedium + 2 * OVERHANG,
    )
  })

  it('Given no whisper, should promote the glyph past its in-composition size rather than leave it stranded in an empty card', () => {
    const promoted = svgNode(render('small', { content: { ...CONTENT, text: null } })).props
      .style as Record<string, number>

    expect(promoted.width).toBe(widget.moonSize.textlessSmall + 2 * OVERHANG)
    expect(widget.moonSize.textlessSmall).toBeGreaterThan(widget.sky.glyphSize.small)
  })
})

describe('[SkyWidget] the gate', () => {
  it('Given a 2x2 dragged to its declared 110dp minimum, should draw the same promoted moon the textless day draws rather than an ellipsised whisper', () => {
    const gated = render('small', { width: 110, height: 110 })
    const textless = render('small', { content: { ...CONTENT, text: null } })

    expect(textNodes(gated)).toHaveLength(0)
    expect((svgNode(gated).props.style as Record<string, number>).width).toBe(
      widget.moonSize.textlessSmall + 2 * OVERHANG,
    )
    expect(svgNode(gated).props.svg).toBe(svgNode(textless).props.svg)
  })

  it('Given a launcher that reports nothing yet, should draw the moon alone rather than one word a line', () => {
    for (const cell of [
      { width: 0, height: 0 },
      { width: 0, height: 170 },
      { width: 170, height: 0 },
    ]) {
      expect(textNodes(render('small', cell))).toHaveLength(0)
    }
  })

  it('Given the gate closes, should still announce the whisper in full — the words leave the plate, never the widget', () => {
    expect(render('small', { width: 110, height: 110 }).props.accessibilityLabel).toBe(
      `Luna creciente, 30% iluminada. ${LONG}`,
    )
  })

  it('Given the maximum accessibility font scale on a nominal 4x2, should choose the moon over a cut sentence', () => {
    expect(textNodes(render('medium', { fontScale: widget.fontScaleCeiling }))).toHaveLength(0)
  })
})
