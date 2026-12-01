import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('react-native', () => ({ View: 'View', StyleSheet: { create: (styles: unknown) => styles } }))
vi.mock('react-native-reanimated', () => ({
  default: { View: (props: Record<string, unknown>) => createElement('AnimatedView', props, props.children as ReactNode) },
  Easing: { bezier: () => (progress: number) => progress },
}))
vi.mock('@tides/ui', () => ({ BoxHeader: (props: Record<string, unknown>) => createElement('BoxHeader', props) }))
vi.mock('../../../language', () => ({ useTranslate: () => (key: string) => key }))
vi.mock('../sky-door/sky-door', () => ({ SkyDoor: (props: Record<string, unknown>) => createElement('SkyDoor', props) }))

import { SkyBox } from './sky-box'

describe('[SkyBox]', () => {
  it('Given the sky box, should put Your sky in the group header of the one door and pass the open action through', () => {
    const onOpen = vi.fn()
    let tree!: TestRenderer.ReactTestRenderer
    act(() => {
      tree = TestRenderer.create(createElement(SkyBox, { onOpen }))
    })
    const door = tree.root.findByType('SkyDoor' as never)

    expect(door.props.onOpen).toBe(onOpen)
    expect(door.props.header.props.title).toBe('echoes.sky.title')
  })
})
