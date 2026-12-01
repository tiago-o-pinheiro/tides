import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  listeners: new Set<(state: string) => void>(),
}))

vi.mock('react-native', () => ({
  AppState: {
    addEventListener: (_event: string, listener: (state: string) => void) => {
      mocks.listeners.add(listener)
      return { remove: () => { mocks.listeners.delete(listener) } }
    },
  },
}))

import { type ComposerExit } from '../lib/composer-seed'
import { useBackgroundDraftKeep } from './use-background-draft-keep'

type Api = ReturnType<typeof useBackgroundDraftKeep>

const renderHook = (exit: ComposerExit, keep: () => void) => {
  const captured: { current: Api | null } = { current: null }
  const Probe = (props: { exit: ComposerExit; keep: () => void }) => {
    captured.current = useBackgroundDraftKeep(props)
    return null
  }
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, { exit, keep }))
  })
  const rerender = (next: ComposerExit) => {
    act(() => {
      renderer.update(createElement(Probe, { exit: next, keep }))
    })
  }
  return { captured: captured as { current: Api }, renderer, rerender }
}

const appGoesTo = (state: string) => {
  act(() => { mocks.listeners.forEach((listener) => listener(state)) })
}

describe('[useBackgroundDraftKeep]', () => {
  beforeEach(() => {
    mocks.listeners.clear()
  })

  it('Given a page worth keeping, should keep it when the app goes to the background and remember it did', () => {
    const keep = vi.fn()
    const { captured } = renderHook('keep', keep)

    expect(captured.current.wasKeptOnBackground()).toBe(false)
    appGoesTo('background')

    expect(keep).toHaveBeenCalledTimes(1)
    expect(captured.current.wasKeptOnBackground()).toBe(true)
  })

  it.each(['active', 'inactive'])('Given the app turns %s, should keep nothing', (state) => {
    const keep = vi.fn()
    renderHook('keep', keep)

    appGoesTo(state)

    expect(keep).not.toHaveBeenCalled()
  })

  it('Given the page became worth keeping after mount, should read the exit at the moment the app leaves', () => {
    const keep = vi.fn()
    const { rerender } = renderHook('close', keep)

    appGoesTo('background')
    rerender('keep')
    appGoesTo('background')

    expect(keep).toHaveBeenCalledTimes(1)
  })

  it('Given the composer closed, should stop listening', () => {
    const keep = vi.fn()
    const { renderer } = renderHook('keep', keep)

    act(() => renderer.unmount())
    appGoesTo('background')

    expect(keep).not.toHaveBeenCalled()
    expect(mocks.listeners.size).toBe(0)
  })
})
