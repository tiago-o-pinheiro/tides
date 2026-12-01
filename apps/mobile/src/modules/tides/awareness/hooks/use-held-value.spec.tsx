import { describe, expect, it } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { useHeldValue } from './use-held-value'

const mount = (value: string, held: boolean) => {
  let shown = ''
  const Probe = ({ current, hold }: { current: string; hold: boolean }) => {
    shown = useHeldValue(current, hold)
    return null
  }
  let tree: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    tree = TestRenderer.create(createElement(Probe, { current: value, hold: held }))
  })
  const rendered = tree as unknown as TestRenderer.ReactTestRenderer
  return {
    shown: () => shown,
    set: (current: string, hold: boolean) =>
      act(() => rendered.update(createElement(Probe, { current, hold }))),
  }
}

describe('[useHeldValue]', () => {
  it('Given nothing is held, should follow the value', () => {
    const { shown, set } = mount('a', false)

    set('b', false)

    expect(shown()).toBe('b')
  })

  it('Given the hold starts, should keep what was last shown while the value moves on', () => {
    const { shown, set } = mount('a', false)

    set('a', true)
    set('b', true)

    expect(shown()).toBe('a')
  })

  it('Given the hold ends, should catch up to the live value in that same render', () => {
    const { shown, set } = mount('a', false)
    set('a', true)
    set('b', true)

    set('b', false)

    expect(shown()).toBe('b')
  })
})
