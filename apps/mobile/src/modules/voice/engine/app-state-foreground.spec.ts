import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  currentState: 'active' as string,
  listeners: [] as Array<(state: string) => void>,
  removed: 0,
}))

vi.mock('react-native', () => ({
  AppState: {
    get currentState() {
      return mocks.currentState
    },
    addEventListener: (_event: string, listener: (state: string) => void) => {
      mocks.listeners.push(listener)
      return { remove: () => void (mocks.removed += 1) }
    },
  },
}))

import { createAppStateForeground } from './app-state-foreground'

describe('[createAppStateForeground]', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    mocks.currentState = 'background'
    mocks.listeners = []
    mocks.removed = 0
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given the app state, should be active only when it is active', () => {
    const port = createAppStateForeground()

    expect(port.isActive()).toBe(false)
    mocks.currentState = 'active'
    expect(port.isActive()).toBe(true)
  })

  it('Given the app returning to active, should resolve true and stop listening', async () => {
    const wait = createAppStateForeground().waitUntilActive(15_000)
    mocks.listeners.forEach((listener) => listener('inactive'))
    mocks.listeners.forEach((listener) => listener('active'))

    await expect(wait.done).resolves.toBe(true)
    expect(mocks.removed).toBe(1)
  })

  it('Given no return within the bound, should resolve false and stop listening', async () => {
    const wait = createAppStateForeground().waitUntilActive(15_000)
    await vi.advanceTimersByTimeAsync(15_000)

    await expect(wait.done).resolves.toBe(false)
    expect(mocks.removed).toBe(1)
  })

  it('Given an abort, should resolve false at once and leave no timer or listener', async () => {
    const wait = createAppStateForeground().waitUntilActive(15_000)
    wait.abort()

    await expect(wait.done).resolves.toBe(false)
    expect(mocks.removed).toBe(1)
    expect(vi.getTimerCount()).toBe(0)
  })
})
