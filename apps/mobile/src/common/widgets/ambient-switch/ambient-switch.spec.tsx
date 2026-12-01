import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({ awake: true }))

vi.mock('@tides/ui', () => ({
  Switch: (props: Record<string, unknown>) => createElement('Switch', props),
}))

vi.mock('../../components/ambient-motion', () => ({
  useAmbientMotion: () => mocks.awake,
}))

import { AmbientSwitch } from './ambient-switch'

describe('[AmbientSwitch]', () => {
  it('Given the host is covered, should pass its paused motion state to the UI switch', () => {
    mocks.awake = false
    let renderer!: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(createElement(AmbientSwitch, {
        on: true,
        onChange: vi.fn(),
        accessibilityLabel: 'Moon phase',
        onLabel: 'On',
        offLabel: 'Off',
        saving: true,
      }))
    })
    expect(renderer.root.findByType('Switch' as never).props.motionAwake).toBe(false)
    mocks.awake = true
  })
})
