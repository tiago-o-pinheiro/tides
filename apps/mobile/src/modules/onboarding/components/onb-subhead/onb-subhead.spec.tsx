import { createElement, type ComponentProps, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { describe, expect, it, vi } from 'vitest'
import { colors, layout, sizes, spacing, typography } from '@tides/styleguide'
import { OnbSubhead } from './onb-subhead'

const device = vi.hoisted(() => ({ fontScale: 1 }))

vi.mock('react-native', () => ({
  Text: (props: Record<string, unknown>) =>
    createElement('Text', props, (props as { children?: ReactNode }).children),
  StyleSheet: { create: (styles: unknown) => styles },
  Platform: { OS: 'ios', select: (spec: Record<string, unknown>) => spec.ios },
  useWindowDimensions: () => ({ fontScale: device.fontScale }),
}))

vi.mock('react-native-reanimated', () => ({
  default: {},
  Easing: { bezier: () => (t: number) => t },
}))

type Rendered = { multiplier: number | undefined; style: Record<string, unknown> }

const flatten = (style: unknown): Record<string, unknown> =>
  Array.isArray(style)
    ? Object.assign({}, ...style.map(flatten))
    : ((style ?? {}) as Record<string, unknown>)

const renderSubhead = (
  props: ComponentProps<typeof OnbSubhead>,
  fontScale = 1,
): Rendered => {
  device.fontScale = fontScale
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(OnbSubhead, props))
  })
  const text = renderer!.root.findByType('Text' as never)
  return {
    multiplier: text.props.maxFontSizeMultiplier as number | undefined,
    style: flatten(text.props.style),
  }
}

describe('[OnbSubhead]', () => {
  it('Given no alignment, should start at the screen gutter and run left across the full measure, as the onboarding boards draw it', () => {
    const sub = renderSubhead({ children: 'atmosphere', italic: true })

    expect(sub.style.textAlign).toBe('left')
    expect(sub.style.alignSelf).toBe('stretch')
    expect(sub.style.paddingHorizontal).toBe(layout.screenGutter)
    expect(sub.style.maxWidth).toBeUndefined()
  })

  it('Given a left sub at accessibility scales, should never need the measure release a centred column needs', () => {
    const grown = renderSubhead({ children: 'disclosure', role: 'disclosure' }, 2)

    expect(grown.style.textAlign).toBe('left')
    expect(grown.style.paddingHorizontal).toBe(layout.screenGutter)
    expect(grown.style.maxWidth).toBeUndefined()
  })

  it('Given an atmosphere sub, should keep its felt face under the title ceiling', () => {
    const italic = renderSubhead({ children: 'atmosphere', italic: true })
    expect(italic.multiplier).toBe(sizes.fontScaleCeiling.title)
    expect(italic.style.fontFamily).toBe(typography.body.fontFamily)
    expect(italic.style.color).toBe(colors.text.secondary)

    const roman = renderSubhead({ children: 'atmosphere' })
    expect(roman.multiplier).toBe(sizes.fontScaleCeiling.title)
    expect(roman.style.fontFamily).toBe(typography.body.fontFamily)
  })

  it('Given the centred alignment A.1 asks for, should keep the calibrated centred measure at every scale', () => {
    const centred = renderSubhead({ children: 'atmosphere', align: 'center' })
    expect(centred.style.textAlign).toBe('center')
    expect(centred.style.alignSelf).toBe('center')
    expect(centred.style.maxWidth).toBe(320)
    expect(centred.style.paddingHorizontal).toBe(spacing[8])

    const grown = renderSubhead({ children: 'atmosphere', align: 'center' }, 2)
    expect(grown.style.maxWidth).toBe(320)
    expect(grown.style.paddingHorizontal).toBe(spacing[8])
  })

  it('Given a disclosure, should set the stated fact in the plain 13/20 face in secondary ink, growing without a ceiling', () => {
    const disclosure = renderSubhead({ children: 'disclosure', role: 'disclosure' }, 2)

    expect(disclosure.multiplier).toBeUndefined()
    expect(disclosure.style.fontFamily).toBe(typography.label.fontFamily)
    expect(disclosure.style.fontSize).toBe(typography.label.fontSize)
    expect(disclosure.style.lineHeight).toBe(typography.label.lineHeight)
    expect(disclosure.style.color).toBe(colors.text.secondary)
  })

  it('Given the union is the only thing standing between a disclosure and the felt face, should hold the plain face at runtime too', () => {
    const forced = renderSubhead({
      children: 'disclosure',
      role: 'disclosure',
      italic: true,
    } as unknown as ComponentProps<typeof OnbSubhead>)

    expect(forced.style.fontFamily).toBe(typography.label.fontFamily)
  })

  it('Given a benefit, should carry it in the felt 19/28 italic in the primary ink under the title ceiling', () => {
    const benefit = renderSubhead({ children: 'benefit', role: 'benefit' })

    expect(benefit.multiplier).toBe(sizes.fontScaleCeiling.title)
    expect(benefit.style.fontFamily).toBe(typography.body.fontFamily)
    expect(benefit.style.fontSize).toBe(typography.body.fontSize)
    expect(benefit.style.lineHeight).toBe(typography.body.lineHeight)
    expect(benefit.style.color).toBe(colors.text.primary)
    expect(benefit.style.textAlign).toBe('left')
  })

  it('Given a centred disclosure, should release the measure to the screen gutter at the house threshold and stay centred in both bands', () => {
    const below = renderSubhead({ children: 'disclosure', role: 'disclosure', align: 'center' }, 1.29)
    expect(below.style.maxWidth).toBe(320)
    expect(below.style.paddingHorizontal).toBe(spacing[8])
    expect(below.style.textAlign).toBe('center')

    const atThreshold = renderSubhead(
      { children: 'disclosure', role: 'disclosure', align: 'center' },
      1.3,
    )
    expect(atThreshold.style.maxWidth).toBeUndefined()
    expect(atThreshold.style.paddingHorizontal).toBe(layout.screenGutter)
    expect(atThreshold.style.textAlign).toBe('center')
    expect(atThreshold.style.alignSelf).toBe('center')
  })
})
