import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { layout, sizes, spacing } from '@tides/styleguide'

const screen = vi.hoisted(() => ({ width: 390 }))

vi.mock('react-native', () => ({
  View: (props: Record<string, unknown>) =>
    createElement('View', props, (props as { children?: ReactNode }).children),
  StyleSheet: { create: (styles: unknown) => styles },
  useWindowDimensions: () => ({ width: screen.width, height: 800 }),
}))
vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))
vi.mock('../../../echoes/ledger-plate', () => ({
  AlmanacPlate: (props: Record<string, unknown>) =>
    createElement('AlmanacPlate', props, props.children as ReactNode),
}))
vi.mock('../../../components/tide-line-mark', () => ({
  TideLineMark: (props: Record<string, unknown>) => createElement('TideLineMark', props),
}))

import { AwarenessReviewHero } from './awareness-review-hero'

const mount = () => {
  let tree: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    tree = TestRenderer.create(createElement(AwarenessReviewHero))
  })
  return tree as unknown as TestRenderer.ReactTestRenderer
}

describe('[AwarenessReviewHero]', () => {
  it('Given the hero, should draw the tide line on a plate and nothing else', () => {
    const tree = mount()

    expect(tree.root.findAllByType('TideLineMark' as never)).toHaveLength(1)
    expect(tree.root.findAllByType('AlmanacPlate' as never)).toHaveLength(1)
  })

  it('Given the hero, should show no count, no text and no number anywhere', () => {
    const tree = mount()
    const rendered = JSON.stringify(tree.toJSON())

    expect(tree.root.findAllByType('Text' as never)).toHaveLength(0)
    expect(rendered).not.toMatch(/"children":\["?\d/)
  })

  it('Given a wide screen, should cap the mark at the natal wheel size', () => {
    screen.width = 1200

    expect(mount().root.findByType('TideLineMark' as never).props.size).toBe(sizes.you.natalWheel)
  })

  it('Given a narrow screen, should fit the mark inside the plate', () => {
    screen.width = 300

    expect(mount().root.findByType('TideLineMark' as never).props.size).toBe(
      300 - (2 * layout.screenGutter + 2 * spacing[6]),
    )
  })
})
