import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const appState = vi.hoisted(() => ({
  listeners: [] as Array<(state: string) => void>,
  removed: 0,
}))

vi.mock('react-native', () => ({
  AppState: {
    addEventListener: (_event: string, listener: (state: string) => void) => {
      appState.listeners.push(listener)
      return { remove: () => (appState.removed += 1) }
    },
  },
}))

import { useNowBand } from './use-now-band'

const mountHook = () => {
  const seen: string[] = []
  const Probe = () => {
    seen.push(useNowBand())
    return null
  }
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(Probe))
  })
  return { seen, tree }
}

const at = (hour: number) => vi.setSystemTime(new Date(2026, 10, 4, hour, 0, 0))

describe('useNowBand', () => {
  afterEach(() => {
    vi.useRealTimers()
    appState.listeners.length = 0
    appState.removed = 0
  })

  it('Given the app returns to the foreground in a new band, should switch to that band', () => {
    vi.useFakeTimers()
    at(10)
    const { seen } = mountHook()
    expect(seen.at(-1)).toBe('dia')

    at(22)
    act(() => appState.listeners.forEach((listener) => listener('active')))
    expect(seen.at(-1)).toBe('noche')
  })

  it('Given the app goes to the background, should keep the band', () => {
    vi.useFakeTimers()
    at(10)
    const { seen } = mountHook()

    at(15)
    act(() => appState.listeners.forEach((listener) => listener('background')))
    expect(seen.at(-1)).toBe('dia')
  })

  it('Given an unmount, should remove the listener', () => {
    const { tree } = mountHook()
    act(() => tree.unmount())
    expect(appState.removed).toBe(1)
  })

  it('Given the hook source, should hold no timer', () => {
    const source = readFileSync(join(__dirname, 'use-now-band.ts'), 'utf8')
    expect(source).not.toMatch(/setInterval|setTimeout/)
  })
})
