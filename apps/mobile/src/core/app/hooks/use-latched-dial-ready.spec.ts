import { describe, expect, it } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { useLatchedDialReady } from './use-latched-dial-ready'

const renderLatch = (initialRaw: boolean) => {
  const captured: { current: boolean | null } = { current: null }
  const Probe = ({ raw }: { raw: boolean }) => {
    captured.current = useLatchedDialReady(raw)
    return null
  }
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, { raw: initialRaw }))
  })
  const update = (raw: boolean) => {
    act(() => {
      renderer.update(createElement(Probe, { raw }))
    })
  }
  return { captured, update }
}

describe('[useLatchedDialReady]', () => {
  it('Given raw false, should return false', () => {
    const { captured } = renderLatch(false)

    expect(captured.current).toBe(false)
  })

  it('Given raw flips to true, should return true', () => {
    const { captured, update } = renderLatch(false)

    update(true)

    expect(captured.current).toBe(true)
  })

  it('Given raw returns to false after latching, should stay true', () => {
    const { captured, update } = renderLatch(false)

    update(true)
    expect(captured.current).toBe(true)

    update(false)
    expect(captured.current).toBe(true)

    update(true)
    update(false)
    expect(captured.current).toBe(true)
  })

  it('Given raw true at mount, should return true from the first render', () => {
    const { captured } = renderLatch(true)

    expect(captured.current).toBe(true)
  })
})
