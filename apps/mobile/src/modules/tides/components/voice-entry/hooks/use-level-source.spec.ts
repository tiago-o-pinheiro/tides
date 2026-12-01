import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('react-native-reanimated', async () => {
  const { useRef } = await import('react')
  return {
    useSharedValue: (initial: number) => useRef({ value: initial }).current,
    Easing: { bezier: () => () => 0 },
  }
})

import { useLevelSource } from './use-level-source'

type Api = ReturnType<typeof useLevelSource>

const harness = (listening: boolean) => {
  const latest: { current: Api | null } = { current: null }
  const Probe = (props: { listening: boolean }) => {
    latest.current = useLevelSource(props.listening)
    return null
  }
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, { listening }))
  })
  return {
    api: () => latest.current as Api,
    push: (value: number) => act(() => latest.current?.pushSample(value)),
    listen: (next: boolean) => act(() => renderer.update(createElement(Probe, { listening: next }))),
  }
}

describe('[useLevelSource]', () => {
  it('Given a sample while listening, should hand the orb that level', () => {
    const view = harness(true)
    view.push(0.5)

    expect(view.api().level.value).toBe(0.5)
  })

  it('Given the session ending, should return the level to silence', () => {
    const view = harness(true)
    view.push(0.5)
    view.listen(false)

    expect(view.api().level.value).toBe(0)
  })
})
