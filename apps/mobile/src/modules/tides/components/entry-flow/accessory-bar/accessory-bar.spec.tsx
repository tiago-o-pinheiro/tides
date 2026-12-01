import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { sizes } from '@tides/styleguide'

const mocks = vi.hoisted(() => ({
  hazeClearance: vi.fn<(clearance: number | null) => void>(),
}))

vi.mock('react-native', () => {
  const primitive =
    (name: string) => (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: primitive('View'),
    StyleSheet: { create: <T,>(styles: T) => styles },
  }
})
vi.mock('react-native-reanimated', () => ({
  default: {
    View: (props: Record<string, unknown>) =>
      createElement('AnimatedView', props, (props as { children?: unknown }).children as never),
  },
  Easing: { bezier: () => (progress: number) => progress },
}))
vi.mock('../../../../../common/components', () => ({
  useHazeClearance: mocks.hazeClearance,
}))

import { AccessoryBar } from './accessory-bar'

const render = (lift: number) => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(AccessoryBar, { barStyle: {}, lift, children: createElement('Save') }),
    )
  })
  return renderer
}

describe('[AccessoryBar]', () => {
  it('Given the bar resting on the floor, should hand its top edge to the haze', () => {
    render(28)

    expect(mocks.hazeClearance).toHaveBeenLastCalledWith(28 + sizes.composer.accessoryBar)
  })

  it('Given the keyboard lifts the bar, should move the haze above it', () => {
    const renderer = render(28)

    act(() => {
      renderer.update(createElement(AccessoryBar, { barStyle: {}, lift: 340, children: createElement('Save') }))
    })

    expect(mocks.hazeClearance).toHaveBeenLastCalledWith(340 + sizes.composer.accessoryBar)
  })

  it('Given the reserved voice slot, should keep it silent to touch and to the screen reader', () => {
    const slot = render(28).root.findAllByType('View' as never)[0]!

    expect(slot.props).toMatchObject({
      pointerEvents: 'none',
      accessibilityElementsHidden: true,
      importantForAccessibility: 'no-hide-descendants',
    })
  })

  it('Given the action, should hold it on the trailing side of the voice slot', () => {
    const bar = render(28).root.findByType('AnimatedView' as never)

    expect(bar.props.pointerEvents).toBe('box-none')
    expect(bar.findAllByType('Save' as never)).toHaveLength(1)
  })
})
