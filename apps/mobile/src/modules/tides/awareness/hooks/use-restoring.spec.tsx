import { describe, expect, it } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { useRestoring } from './use-restoring'

const harness = () => {
  let state: ReturnType<typeof useRestoring> | null = null
  const Probe = () => {
    state = useRestoring()
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return () => state!
}

describe('[useRestoring]', () => {
  it('Given a restore begins, should hold its key once even if begun twice', () => {
    const read = harness()

    act(() => read().begin('a'))
    act(() => read().begin('a'))

    expect(read().keys).toEqual(['a'])
  })

  it('Given a restore ends, should release only that key', () => {
    const read = harness()
    act(() => read().begin('a'))
    act(() => read().begin('b'))

    act(() => read().end('a'))

    expect(read().keys).toEqual(['b'])
  })
})
