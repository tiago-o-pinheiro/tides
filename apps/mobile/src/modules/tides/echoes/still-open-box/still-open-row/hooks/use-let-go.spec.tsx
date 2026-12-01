import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, useState } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
vi.mock('react-native', () => ({ Platform: { OS: 'ios' }, StyleSheet: { create: (styles: unknown) => styles } }))
vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (progress: number) => progress } }))

import { duration } from '@tides/styleguide'
import { useLetGo } from './use-let-go'

type Api = ReturnType<typeof useLetGo>

const mount = (commit: () => Promise<boolean>, initiallyActive = true) => {
  const onStart = vi.fn()
  const api: { current: Api | null } = { current: null }
  const parent: { setLettingGoId: (id: string | null) => void; setActive: (next: boolean) => void } = { setLettingGoId: () => {}, setActive: () => {} }
  const Probe = () => {
    const [lettingGoId, setLettingGoId] = useState<string | null>(null)
    const [active, setActive] = useState(initiallyActive)
    parent.setActive = setActive
    parent.setLettingGoId = setLettingGoId
    api.current = useLetGo({
      id: 'a',
      lettingGoId,
      active,
      onStart: (id) => {
        onStart(id)
        setLettingGoId(id)
      },
      commit,
    })
    return null
  }
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(Probe))
  })
  return { api, onStart, tree, setActive: (next: boolean) => act(() => parent.setActive(next)), setLettingGoId: (next: string | null) => act(() => parent.setLettingGoId(next)) }
}

describe('[useLetGo]', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given Let it go, should wait in the undo window and send nothing yet', () => {
    const commit = vi.fn(async () => true)
    const { api, onStart } = mount(commit)

    act(() => api.current!.letGo())

    expect(api.current!.phase).toBe('letting-go')
    expect(onStart).toHaveBeenCalledWith('a')
    act(() => {
      vi.advanceTimersByTime(duration.threadUndoHold - 1)
    })
    expect(commit).not.toHaveBeenCalled()
  })

  it('Given the window closes, should commit once and fade', async () => {
    const commit = vi.fn(async () => true)
    const { api } = mount(commit)
    act(() => api.current!.letGo())

    await act(async () => {
      vi.advanceTimersByTime(duration.threadUndoHold)
    })

    expect(commit).toHaveBeenCalledTimes(1)
    expect(api.current!.phase).toBe('fading')
  })

  it('Given Undo inside the window, should return to open and never commit', async () => {
    const commit = vi.fn(async () => true)
    const { api } = mount(commit)
    act(() => api.current!.letGo())

    act(() => api.current!.undo())
    await act(async () => {
      vi.advanceTimersByTime(duration.threadUndoHold * 2)
    })

    expect(api.current!.phase).toBe('open')
    expect(commit).not.toHaveBeenCalled()
  })

  it('Given the commit fails, should bring the row back open', async () => {
    const commit = vi.fn(async () => false)
    const { api } = mount(commit)
    act(() => api.current!.letGo())

    await act(async () => {
      vi.advanceTimersByTime(duration.threadUndoHold)
    })

    expect(api.current!.phase).toBe('open')
  })

  it('Given another row is let go, should commit this one at once so two bars never show', async () => {
    const commit = vi.fn(async () => true)
    const { api, setLettingGoId } = mount(commit)
    act(() => api.current!.letGo())

    await act(async () => {
      setLettingGoId('b')
    })

    expect(commit).toHaveBeenCalledTimes(1)
  })

  it('Given the row unmounts inside the window, should send nothing', async () => {
    const commit = vi.fn(async () => true)
    const { api, tree } = mount(commit)
    act(() => api.current!.letGo())

    act(() => tree.unmount())
    await act(async () => {
      vi.advanceTimersByTime(duration.threadUndoHold * 2)
    })

    expect(commit).not.toHaveBeenCalled()
  })

  it('Given the screen goes inactive inside the window, should cancel the let-go, send nothing and bring the row back open', async () => {
    const commit = vi.fn(async () => true)
    const { api, setActive } = mount(commit)
    act(() => api.current!.letGo())

    setActive(false)
    await act(async () => {
      vi.advanceTimersByTime(duration.threadUndoHold * 2)
    })

    expect(api.current!.phase).toBe('open')
    expect(commit).not.toHaveBeenCalled()
  })

  it('Given expiry, Undo, Let it go and a second expiry while the first delete is in flight, should send exactly one delete', async () => {
    let release!: (value: boolean) => void
    const commit = vi.fn(() => new Promise<boolean>((resolve) => { release = resolve }))
    const { api } = mount(commit)
    act(() => api.current!.letGo())
    await act(async () => {
      vi.advanceTimersByTime(duration.threadUndoHold)
    })

    act(() => api.current!.undo())
    act(() => api.current!.letGo())
    await act(async () => {
      vi.advanceTimersByTime(duration.threadUndoHold * 2)
    })

    expect(commit).toHaveBeenCalledTimes(1)
    expect(api.current!.phase).toBe('fading')
    await act(async () => release(true))
    expect(commit).toHaveBeenCalledTimes(1)
  })

  it('Given another row is let go and the screen goes inactive in the same render, should send nothing and return to open', async () => {
    const commit = vi.fn(async () => true)
    const { api, setLettingGoId, setActive } = mount(commit)
    act(() => api.current!.letGo())

    await act(async () => {
      setLettingGoId('b')
      setActive(false)
    })

    expect(commit).not.toHaveBeenCalled()
    expect(api.current!.phase).toBe('open')
  })
})
