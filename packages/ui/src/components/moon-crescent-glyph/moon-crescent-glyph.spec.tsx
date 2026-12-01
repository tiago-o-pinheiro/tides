import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { colors } from '@tides/styleguide'
import { MoonCrescentGlyph } from './moon-crescent-glyph'

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

vi.mock('react-native-svg', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: mockPrimitive('Svg'),
    Circle: mockPrimitive('Circle'),
    Defs: mockPrimitive('Defs'),
    Mask: mockPrimitive('Mask'),
    Rect: mockPrimitive('Rect'),
  }
})

const VIEWBOX = 40

const hostName = (node: TestRenderer.ReactTestInstance): string =>
  typeof node.type === 'string' ? node.type : ''

const render = (
  props: Parameters<typeof MoonCrescentGlyph>[0],
): TestRenderer.ReactTestRenderer => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(MoonCrescentGlyph, props))
  })
  return renderer!
}

const defaults = { size: 44, maskId: 'test-mask', ringColor: '#ffffff' }

describe('[MoonCrescentGlyph]', () => {
  it('Given a size, should draw into a square box at the shared viewBox so the mark never distorts', () => {
    const svg = render(defaults).root.find((node) => hostName(node) === 'Svg')

    expect(svg.props.width).toBe(defaults.size)
    expect(svg.props.height).toBe(defaults.size)
    expect(svg.props.viewBox).toBe(`0 0 ${VIEWBOX} ${VIEWBOX}`)
  })

  it('Given the glyph is aligned by its box, should carry no transform that would move the ring off the box centre', () => {
    expect(render(defaults).root.find((node) => hostName(node) === 'Svg').props.style).toBeUndefined()
  })

  it('Given the ring, should sit concentric with its own box so the box centre is the ring centre', () => {
    const rings = render(defaults)
      .root.findAll((node) => hostName(node) === 'Circle')
      .filter((circle) => circle.props.fill !== 'black')

    expect(rings).toHaveLength(2)
    for (const ring of rings) {
      expect(ring.props.cx).toBe(VIEWBOX / 2)
      expect(ring.props.cy).toBe(VIEWBOX / 2)
    }
  })

  it('Given two glyphs on one screen, each should mask through its own id rather than a shared one', () => {
    const onboarding = render({ ...defaults, maskId: 'wm-mask' })
    const card = render({ ...defaults, maskId: 'share-crescent-mask' })

    const maskIdOf = (renderer: TestRenderer.ReactTestRenderer): unknown =>
      renderer.root.find((node) => hostName(node) === 'Mask').props.id
    const maskedFillOf = (renderer: TestRenderer.ReactTestRenderer): unknown =>
      renderer.root.find(
        (node) => hostName(node) === 'Circle' && node.props.fill === colors.sage.ink,
      ).props.mask

    expect(maskIdOf(onboarding)).toBe('wm-mask')
    expect(maskIdOf(card)).toBe('share-crescent-mask')
    expect(maskedFillOf(onboarding)).toBe('url(#wm-mask)')
    expect(maskedFillOf(card)).toBe('url(#share-crescent-mask)')
  })

  it('Given a ring colour, should carry it on the stroke while the lit body stays sage across every host', () => {
    const glyph = render({ ...defaults, ringColor: '#abcdef' })
    const circles = glyph.root.findAll((node) => hostName(node) === 'Circle')

    expect(circles.some((circle) => circle.props.stroke === '#abcdef')).toBe(true)
    expect(circles.some((circle) => circle.props.fill === colors.sage.ink)).toBe(true)
  })
})
