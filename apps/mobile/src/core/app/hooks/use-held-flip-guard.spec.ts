import { describe, expect, it } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { useHeldFlipGuard } from './use-held-flip-guard'

type GuardProps = { heldRaw: boolean; selectionActive: boolean }
type Captured = { held: boolean; releaseHeldDefer: () => void } | null

const renderGuard = (initial: GuardProps) => {
  const captured: { current: Captured } = { current: null }
  const Probe = (props: GuardProps) => {
    captured.current = useHeldFlipGuard(props)
    return null
  }
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, initial))
  })
  const update = (props: GuardProps) => {
    act(() => {
      renderer.update(createElement(Probe, props))
    })
  }
  return { captured, update }
}

describe('[useHeldFlipGuard]', () => {
  it('Given heldRaw rises while selectionActive is true, should defer and keep held false', () => {
    const { captured, update } = renderGuard({ heldRaw: false, selectionActive: true })

    update({ heldRaw: true, selectionActive: true })

    expect(captured.current?.held).toBe(false)
  })

  it('Given heldRaw rises while selectionActive is false, should follow immediately', () => {
    const { captured, update } = renderGuard({ heldRaw: false, selectionActive: false })

    update({ heldRaw: true, selectionActive: false })

    expect(captured.current?.held).toBe(true)
  })

  it('Given a deferred rise, should apply it once releaseHeldDefer is called', () => {
    const { captured, update } = renderGuard({ heldRaw: false, selectionActive: true })

    update({ heldRaw: true, selectionActive: true })
    expect(captured.current?.held).toBe(false)

    act(() => {
      captured.current?.releaseHeldDefer()
    })

    expect(captured.current?.held).toBe(true)
  })

  it('Given heldRaw falls back to false, should reset the defer', () => {
    const { captured, update } = renderGuard({ heldRaw: false, selectionActive: true })

    update({ heldRaw: true, selectionActive: true })
    expect(captured.current?.held).toBe(false)

    update({ heldRaw: false, selectionActive: true })
    expect(captured.current?.held).toBe(false)

    act(() => {
      captured.current?.releaseHeldDefer()
    })
    expect(captured.current?.held).toBe(false)
  })

  it('Given a fall after release, a subsequent rise should behave normally', () => {
    const { captured, update } = renderGuard({ heldRaw: false, selectionActive: true })

    update({ heldRaw: true, selectionActive: true })
    act(() => {
      captured.current?.releaseHeldDefer()
    })
    expect(captured.current?.held).toBe(true)

    update({ heldRaw: false, selectionActive: true })
    expect(captured.current?.held).toBe(false)

    update({ heldRaw: true, selectionActive: false })
    expect(captured.current?.held).toBe(true)
  })

  it('Given releaseHeldDefer is called before the rise is observed (the save-path order), the next heldRaw rise should pass through immediately', () => {
    const { captured, update } = renderGuard({ heldRaw: false, selectionActive: true })

    act(() => {
      captured.current?.releaseHeldDefer()
    })
    expect(captured.current?.held).toBe(false)

    update({ heldRaw: true, selectionActive: true })

    expect(captured.current?.held).toBe(true)
  })

  it('Given no prior release call, a rise with selectionActive true should still defer, releasable afterwards', () => {
    const { captured, update } = renderGuard({ heldRaw: false, selectionActive: true })

    update({ heldRaw: true, selectionActive: true })
    expect(captured.current?.held).toBe(false)

    act(() => {
      captured.current?.releaseHeldDefer()
    })
    expect(captured.current?.held).toBe(true)
  })

  it('Given an armed release, it is consumed by the next rise and does not leak into a later unrelated rise', () => {
    const { captured, update } = renderGuard({ heldRaw: false, selectionActive: true })

    act(() => {
      captured.current?.releaseHeldDefer()
    })

    update({ heldRaw: true, selectionActive: true })
    expect(captured.current?.held).toBe(true)

    update({ heldRaw: false, selectionActive: true })
    expect(captured.current?.held).toBe(false)

    update({ heldRaw: true, selectionActive: true })
    expect(captured.current?.held).toBe(false)
  })

  it('Given selectionActive is false, arming a release beforehand should not disturb the normal pass-through path', () => {
    const { captured, update } = renderGuard({ heldRaw: false, selectionActive: false })

    act(() => {
      captured.current?.releaseHeldDefer()
    })

    update({ heldRaw: true, selectionActive: false })

    expect(captured.current?.held).toBe(true)
  })
})
