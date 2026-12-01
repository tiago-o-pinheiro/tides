import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  kept: null as Record<string, { from: string; to: string; note: string; keptAt: string }> | null,
  listeners: new Set<() => void>(),
}))

vi.mock('@react-native-async-storage/async-storage', () => ({
  default: { getItem: async () => null, setItem: async () => {}, removeItem: async () => {} },
}))
vi.mock('../../../../../core/services/cache/encrypted-storage', () => ({
  isEncryptedBlob: () => true,
  readEncryptedItem: async () => null,
  writeEncryptedItem: async () => {},
}))
vi.mock('../../../../../core/services/cache', async () => {
  const { keptWordsOn } = await vi.importActual<typeof import('../../../../../core/services/cache/persisted-kept-words')>(
    '../../../../../core/services/cache/persisted-kept-words',
  )
  return {
    keptWordsOn,
    readKeptWords: () => mocks.kept,
    subscribeKeptWords: (listener: () => void) => {
      mocks.listeners.add(listener)
      return () => mocks.listeners.delete(listener)
    },
  }
})

import { useKeptWords } from './use-kept-words'

const DAY = { from: '2026-10-24T22:00:00.000Z', to: '2026-10-25T22:00:00.000Z' }
const ON_DAY = '2026-10-25T09:30:00.000Z'
const NEXT_DAY = '2026-10-26T09:30:00.000Z'

const harness = (capturedAt: string) => {
  let kept: ReturnType<typeof useKeptWords> = null
  const Probe = () => {
    kept = useKeptWords(capturedAt)
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return () => kept
}

const keep = (id: string, note: string) => {
  mocks.kept = { ...mocks.kept, [id]: { ...DAY, note, keptAt: `2026-10-25T10:0${Object.keys(mocks.kept ?? {}).length}:00.000Z` } }
  act(() => mocks.listeners.forEach((listener) => listener()))
}

describe('[useKeptWords]', () => {
  beforeEach(() => {
    mocks.kept = null
    mocks.listeners.clear()
  })

  it('Given words kept aside after the page opened, should bring them onto their day', () => {
    const kept = harness(ON_DAY)
    expect(kept()).toBeNull()

    keep('outbox-1', 'lo que escribí sin red')

    expect(kept()).toEqual({ note: 'lo que escribí sin red', ids: ['outbox-1'] })
  })

  it('Given words kept on another day, should leave this day untouched', () => {
    keep('outbox-1', 'lo que escribí sin red')

    expect(harness(NEXT_DAY)()).toBeNull()
  })

  it('Given the kept words let go, should clear them from the page', () => {
    keep('outbox-1', 'lo que escribí sin red')
    const kept = harness(ON_DAY)

    mocks.kept = {}
    act(() => mocks.listeners.forEach((listener) => listener()))

    expect(kept()).toBeNull()
  })
})
