import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { useRowSaveState } from './use-row-save-state'

describe('[useRowSaveState] track', () => {
  it('Given a promise-returning task, should mark the key saving until it settles', async () => {
    let resolveTask: (() => void) | undefined
    const task = () =>
      new Promise<void>((resolve) => {
        resolveTask = resolve
      })
    let hook: ReturnType<typeof useRowSaveState> | undefined
    const Probe = () => {
      hook = useRowSaveState()
      return null
    }
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(createElement(Probe))
    })

    act(() => {
      hook!.track('ai-reflections', task)
    })
    expect(hook!.isSaving('ai-reflections')).toBe(true)

    await act(async () => {
      resolveTask?.()
      await Promise.resolve()
    })
    expect(hook!.isSaving('ai-reflections')).toBe(false)
    renderer!.unmount()
  })
})

describe('[useRowSaveState] pulse', () => {
  it('Given a pulse, should mark the key saving and clear it after the settle window', () => {
    vi.useFakeTimers()
    let hook: ReturnType<typeof useRowSaveState> | undefined
    const Probe = () => {
      hook = useRowSaveState()
      return null
    }
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(createElement(Probe))
    })

    act(() => {
      hook!.pulse('master')
    })
    expect(hook!.isSaving('master')).toBe(true)

    act(() => {
      vi.advanceTimersByTime(900)
    })
    expect(hook!.isSaving('master')).toBe(false)
    renderer!.unmount()
    vi.useRealTimers()
  })
})

describe('[useRowSaveState] failure', () => {
  it('Given a failed draft, should be retrievable by key until cleared', () => {
    let hook: ReturnType<typeof useRowSaveState> | undefined
    const Probe = () => {
      hook = useRowSaveState()
      return null
    }
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(createElement(Probe))
    })

    expect(hook!.failure.get('name')).toBeNull()

    act(() => {
      hook!.failure.set('name', 'Mireia')
    })
    expect(hook!.failure.get('name')).toBe('Mireia')

    act(() => {
      hook!.failure.clear('name')
    })
    expect(hook!.failure.get('name')).toBeNull()
    renderer!.unmount()
  })
})
