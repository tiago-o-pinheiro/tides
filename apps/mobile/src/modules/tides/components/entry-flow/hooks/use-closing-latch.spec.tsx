import { describe, expect, it } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { useClosingLatch } from './use-closing-latch'

type Props = { value: string | null; open: boolean }

const harness = (initial: Props) => {
  let shown: string | null = null
  const Probe = ({ value, open }: Props) => {
    shown = useClosingLatch(value, open)
    return null
  }
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, initial))
  })
  return {
    shown: () => shown,
    update: (props: Props) => act(() => renderer.update(createElement(Probe, props))),
  }
}

describe('[useClosingLatch]', () => {
  it('Given the surface open on a value, should show it', () => {
    expect(harness({ value: 'entry-1', open: true }).shown()).toBe('entry-1')
  })

  it('Given the surface closes and the value clears with it, should hold the last value while it fades', () => {
    const latch = harness({ value: 'entry-1', open: true })

    latch.update({ value: null, open: false })

    expect(latch.shown()).toBe('entry-1')
  })

  it('Given the surface opens again without a value, should let the old one go', () => {
    const latch = harness({ value: 'entry-1', open: true })
    latch.update({ value: null, open: false })

    latch.update({ value: null, open: true })

    expect(latch.shown()).toBeNull()
  })

  it('Given the surface opens on a new value, should show the new one at once', () => {
    const latch = harness({ value: 'entry-1', open: true })
    latch.update({ value: null, open: false })

    latch.update({ value: 'entry-2', open: true })

    expect(latch.shown()).toBe('entry-2')
  })
})
