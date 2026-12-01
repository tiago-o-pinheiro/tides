import { describe, expect, it, vi } from 'vitest'
import type { ReactElement } from 'react'

vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t: number) => t } }))

vi.mock('react-native-android-widget', () => ({
  OverlapWidget: 'OverlapWidget',
  SvgWidget: 'SvgWidget',
  TextWidget: 'TextWidget',
}))

import { widget } from '@tides/styleguide'
import { SKY_WIDGET_TAP_DESTINATION } from '../../sky-widget-config'
import { TodayWidget, type TodayWidgetProps } from './today-widget'

type Node = ReactElement<Record<string, unknown>, string>

const render = (overrides: Partial<TodayWidgetProps> = {}): Node =>
  TodayWidget({
    state: { held: true, moodIdx: 3, moodSlot: 1, intensityFraction: 0.5 },
    word: 'a gusto',
    width: 110,
    height: 110,
    accessibilityLabel: 'a gusto',
    ...overrides,
  }) as Node

const childrenOf = (node: Node): Node[] =>
  ([] as unknown[]).concat(node.props.children as unknown[]).filter(Boolean) as Node[]

const typesIn = (node: Node): string[] => childrenOf(node).map((child) => child.type)

const textNode = (node: Node): Node | undefined =>
  childrenOf(node).find((child) => child.type === 'TextWidget')

const svgNode = (node: Node): Node => childrenOf(node).find((child) => child.type === 'SvgWidget')!

const UNHELD: TodayWidgetProps['state'] = { held: false }

describe('[TodayWidget] unheld', () => {
  it('Given no entry today, should render no text node of any kind — the empty band is the invitation, not a prompt', () => {
    const tree = render({ state: UNHELD, word: null, accessibilityLabel: 'Sin registro de hoy.' })

    expect(typesIn(tree)).toEqual(['SvgWidget'])
    expect(textNode(tree)).toBeUndefined()
  })

  it('Given an entry whose word could not be resolved (an older payload), should still draw the coloured orb rather than drop to the idle frame — and still render no text', () => {
    const tree = render({
      state: { held: true, moodIdx: 4, moodSlot: null, intensityFraction: null },
      word: null,
    })
    const idleTree = render({ state: UNHELD, word: null })

    expect(typesIn(tree)).toEqual(['SvgWidget'])
    expect(svgNode(tree).props.svg).not.toBe(svgNode(idleTree).props.svg)
    expect(svgNode(tree).props.svg).toContain('rgb(202,164,94)')
    expect(svgNode(idleTree).props.svg).toContain('rgb(150,160,170)')
  })
})

describe('[TodayWidget] orb placement', () => {
  it('Given held and unheld, should place the orb canvas at byte-identical margins and size — nothing about checking in moves the orb', () => {
    const heldSvg = svgNode(render()).props.style as Record<string, number>
    const idleSvg = svgNode(render({ state: UNHELD, word: null })).props.style as Record<
      string,
      number
    >

    expect(heldSvg).toEqual(idleSvg)
  })

  it('Given every intensity, should keep the orb canvas margins unchanged — only the drawn diameter reacts', () => {
    const styles = [0, 0.5, 1].map(
      (intensityFraction) =>
        svgNode(render({ state: { held: true, moodIdx: 3, moodSlot: 1, intensityFraction } })).props
          .style,
    )

    expect(styles[1]).toEqual(styles[0])
    expect(styles[2]).toEqual(styles[0])
  })
})

describe('[TodayWidget] unknown cell size', () => {
  it('Given the 0 a launcher reports before it writes the options bundle, should draw the bare plate — every placement is derived from those two numbers, so at 0 the orb lands off the top-left corner and the word above the plate', () => {
    for (const size of [
      { width: 0, height: 0 },
      { width: 0, height: 110 },
      { width: 110, height: 0 },
    ]) {
      const tree = render(size)

      expect(childrenOf(tree)).toEqual([])
      expect(tree.props.style).toEqual(render().props.style)
    }
  })

  it('Given a negative reported dimension on either axis, should draw the bare plate too rather than a partial orb pinned in the corner', () => {
    for (const size of [
      { width: -110, height: 110 },
      { width: 110, height: -110 },
      { width: -110, height: -110 },
    ]) {
      expect(childrenOf(render(size))).toEqual([])
    }
  })

  it('Given the size is unknown, should keep the plate tappable and still announce the state it does know — the cell size is what is missing, not the entry', () => {
    const tree = render({ width: 0, height: 0, accessibilityLabel: 'Sin registro de hoy.' })

    expect(tree.props.clickAction).toBe('OPEN_URI')
    expect(tree.props.clickActionData).toEqual({ uri: SKY_WIDGET_TAP_DESTINATION })
    expect(tree.props.accessibilityLabel).toBe('Sin registro de hoy.')
  })
})

describe('[TodayWidget] surface', () => {
  it('Given any state, should fill with the flat plate at the locked opacity, never under the 85% floor', () => {
    const style = render().props.style as Record<string, unknown>

    expect(style.backgroundColor).toBe(`rgba(15, 21, 25, ${widget.surface.fillOpacity})`)
    expect(widget.surface.fillOpacity).toBeGreaterThanOrEqual(widget.surface.fillOpacityFloor)
  })

  it('Given any state, should carry no gradient — the plate is one flat colour', () => {
    const style = render().props.style as Record<string, unknown>

    expect(style.backgroundGradient).toBeUndefined()
  })
})

describe('[TodayWidget] tap and a11y', () => {
  it('Given a tap anywhere, should open Today rather than deep-link into the entry flow', () => {
    const tree = render()

    expect(tree.props.clickAction).toBe('OPEN_URI')
    expect(tree.props.clickActionData).toEqual({ uri: SKY_WIDGET_TAP_DESTINATION })
  })

  it('Given the root, should carry the composed label — the unheld state is announced even though nothing is drawn', () => {
    expect(render({ state: UNHELD, word: null, accessibilityLabel: 'Sin registro de hoy.' }).props
      .accessibilityLabel).toBe('Sin registro de hoy.')
  })
})

describe('[TodayWidget] descriptor', () => {
  it('Given a held word, should render it once, on one line, bottom-aligned in the padded box', () => {
    const text = textNode(render())!
    const style = text.props.style as Record<string, number>

    expect(text.props.text).toBe('a gusto')
    expect(text.props.maxLines).toBe(1)
    expect(style.marginTop! + style.height!).toBe(110 - widget.today.padding)
  })

  it('Given a held word, should pass a fixed fitted size rather than lean on the library autosize, whose floor is 1sp', () => {
    const style = textNode(render())!.props.style as Record<string, unknown>

    expect(style.adjustsFontSizeToFit).toBeUndefined()
    expect(style.fontSize).toBe(widget.today.descriptorType.maxFontSize)
  })

  it('Given a word too wide for the measure, should shrink it but never below the floor', () => {
    const style = textNode(render({ word: 'desassossegadamente'.repeat(3) }))!.props.style as Record<
      string,
      number
    >

    expect(style.fontSize).toBe(widget.today.descriptorType.minFontSize)
  })

  it('Given the shipped italic-light face, should ask for it by family alone — passing fontStyle/fontWeight makes Android synthesize a slant and a weight the sky note never gets', () => {
    const style = textNode(render())!.props.style as Record<string, unknown>

    expect(style.fontFamily).toBe('CormorantGaramond-Italic-Light')
    expect(style.fontStyle).toBeUndefined()
    expect(style.fontWeight).toBeUndefined()
  })

  it('Given the descriptor, should sit in the 8dp gutter, not the 16dp padding', () => {
    const style = textNode(render())!.props.style as Record<string, number>

    expect(style.paddingLeft).toBe(widget.today.descriptorGutter)
    expect(style.paddingRight).toBe(widget.today.descriptorGutter)
  })
})
