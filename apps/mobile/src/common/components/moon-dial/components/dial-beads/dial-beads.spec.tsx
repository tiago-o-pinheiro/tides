import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { sizes } from '@tides/styleguide'
import { DialBeads } from './dial-beads'

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: mockPrimitive('View'),
    Pressable: ({ style, ...rest }: Record<string, unknown>) =>
      createElement('Pressable', {
        ...rest,
        style: typeof style === 'function' ? (style as (state: { pressed: boolean }) => unknown)({ pressed: false }) : style,
      }),
    StyleSheet: { create: (styles: unknown) => styles },
  }
})

vi.mock('react-native-reanimated', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: { View: mockPrimitive('AnimatedView') },
    Easing: { bezier: () => (t: number) => t },
  }
})

vi.mock('./hooks/use-dial-beads-dim', () => ({
  useDialBeadsDim: () => ({ animatedStyle: {} }),
}))

vi.mock('./hooks/use-bead-invitation', () => ({
  useBeadInvitation: () => ({ phase: { value: 0 }, invited: { value: false } }),
}))

vi.mock('./components/bead-dot/bead-dot', () => ({
  BeadDot: () => null,
}))

const MOOD_WORDS = ['turbulent', 'heavy', 'steady', 'clear', 'bright'] as const

type Overrides = {
  value?: number | null
  interactive?: boolean
  onJump?: (index: number) => void
}

const renderBeads = ({ value = null, interactive = true, onJump = vi.fn() }: Overrides = {}) => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(DialBeads, {
        moodWords: MOOD_WORDS,
        scrub: { value: 2 } as never,
        aimedJS: value ?? 2,
        holdProgress: { value: 0 } as never,
        tintCore: null,
        tintHalo: null,
        active: value !== null,
        dragging: false,
        holding: false,
        value,
        interactive,
        onJump,
      }),
    )
  })
  return renderer!.root.findAllByType('Pressable' as never)
}

const flatten = (style: unknown): Record<string, number> =>
  Object.assign({}, ...(Array.isArray(style) ? style : [style]).flat())

const renderContainerStyle = (): Record<string, number> => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(DialBeads, {
        moodWords: MOOD_WORDS,
        scrub: { value: 2 } as never,
        aimedJS: 2,
        holdProgress: { value: 0 } as never,
        tintCore: null,
        tintHalo: null,
        active: false,
        dragging: false,
        holding: false,
        value: null,
        interactive: true,
        onJump: vi.fn(),
      }),
    )
  })
  return flatten(renderer!.root.findByType('AnimatedView' as never).props.style)
}

describe('[DialBeads]', () => {
  it('Given the mood words, should name every bead so a screen reader does not read five unnamed buttons', () => {
    const beads = renderBeads()

    expect(beads).toHaveLength(MOOD_WORDS.length)
    expect(beads.map((bead) => bead.props.accessibilityLabel)).toEqual([...MOOD_WORDS])
  })

  it('Given a chosen mood, should mark only that bead as checked', () => {
    const beads = renderBeads({ value: 3 })

    expect(beads.map((bead) => bead.props.accessibilityState)).toEqual([
      { checked: false },
      { checked: false },
      { checked: false },
      { checked: true },
      { checked: false },
    ])
  })

  it('Given nothing chosen yet, should mark no bead as checked', () => {
    const beads = renderBeads()

    expect(
      beads.every((bead) => bead.props.accessibilityState.checked === false),
    ).toBe(true)
  })

  it('Given the dial is not interactive, should disable every bead so a screen reader does not advertise a tappable but invisible button', () => {
    const beads = renderBeads({ interactive: false })

    expect(beads.every((bead) => bead.props.disabled === true)).toBe(true)
  })

  it('Given the dial is interactive, should leave every bead enabled', () => {
    const beads = renderBeads({ interactive: true })

    expect(beads.every((bead) => bead.props.disabled === false)).toBe(true)
  })

  it('Given the beads, should give each a radio role', () => {
    expect(renderBeads().every((bead) => bead.props.accessibilityRole === 'radio')).toBe(true)
  })

  it('Given the beads, should lay out five disjoint cells of at least 48 by 48 with no hit slop', () => {
    const cells = renderBeads().map((bead) => flatten(bead.props.style))

    expect(renderBeads().every((bead) => bead.props.hitSlop === undefined)).toBe(true)
    cells.forEach((cell) => {
      expect(cell.width).toBeGreaterThanOrEqual(sizes.touchTarget.comfortable)
      expect(cell.height).toBeGreaterThanOrEqual(sizes.touchTarget.comfortable)
    })
    cells.slice(1).forEach((cell, i) => {
      expect(cell.left).toBeGreaterThanOrEqual((cells[i]?.left ?? 0) + (cells[i]?.width ?? 0))
    })
  })

  it('Given the taller cells, should keep the layout footprint at 18 so the Today height budget does not move', () => {
    const container = renderContainerStyle()

    expect((container.height ?? 0) + (container.marginTop ?? 0) + (container.marginBottom ?? 0)).toBe(18)
    expect(container.zIndex).toBe(1)
  })
})
