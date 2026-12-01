import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('react-native', () => ({
  StyleSheet: { absoluteFill: {} },
  View: (props: Record<string, unknown>) => createElement('View', props, props.children as never),
}))
vi.mock('react-native-reanimated', () => ({}))
vi.mock('./components/star-field', () => ({ StarField: () => createElement('StarField') }))
vi.mock('./components/horizon-glow', () => ({ HorizonGlow: () => createElement('HorizonGlow') }))

import { SkyCanvas } from './sky-canvas'

const mount = (extra: { showStars?: boolean }) => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(SkyCanvas, {
        scrollY: { value: 0 } as never,
        timeOfDay: 'night' as never,
        reduceMotion: false,
        ...extra,
      }),
    )
  })
  return tree
}

describe('[SkyCanvas]', () => {
  it('Given no showStars prop, should keep the star field and the horizon glow', () => {
    const tree = mount({})
    expect(tree.root.findAllByType('StarField' as never)).toHaveLength(1)
    expect(tree.root.findAllByType('HorizonGlow' as never)).toHaveLength(1)
  })

  it('Given showStars false, should drop the star field and keep the horizon glow', () => {
    const tree = mount({ showStars: false })
    expect(tree.root.findAllByType('StarField' as never)).toHaveLength(0)
    expect(tree.root.findAllByType('HorizonGlow' as never)).toHaveLength(1)
  })
})
