import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  show: vi.fn(),
  due: false,
  listeners: new Set<() => void>(),
}))

vi.mock('../../../../../common/components', () => ({ useHaze: () => ({ show: mocks.show }) }))
vi.mock('../../../../language', () => ({ useTranslate: () => (key: string) => key }))
vi.mock('../../../../../core/services/cache', () => ({
  takeKeptWordsAnnouncement: () => {
    const due = mocks.due
    mocks.due = false
    return due
  },
  subscribeKeptWords: (listener: () => void) => {
    mocks.listeners.add(listener)
    return () => mocks.listeners.delete(listener)
  },
}))

import { useKeptWordsHaze } from './use-kept-words-haze'

const Probe = () => {
  useKeptWordsHaze()
  return null
}

const mount = () => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe))
  })
  return renderer
}

const wordsKeptAside = () => {
  mocks.due = true
  act(() => mocks.listeners.forEach((listener) => listener()))
}

const WHISPER = { message: 'entry.kept.haze', tone: 'whisper', dedupeKey: 'entry.kept.words' }

describe('[useKeptWordsHaze]', () => {
  beforeEach(() => {
    mocks.show.mockClear()
    mocks.due = false
    mocks.listeners.clear()
  })

  it('Given words kept aside at drain, should whisper once that they wait on their day', () => {
    mount()
    wordsKeptAside()
    act(() => mocks.listeners.forEach((listener) => listener()))

    expect(mocks.show).toHaveBeenCalledTimes(1)
    expect(mocks.show).toHaveBeenCalledWith(WHISPER)
  })

  it('Given words kept aside before the app could listen, should whisper as soon as it does', () => {
    mocks.due = true
    mount()

    expect(mocks.show).toHaveBeenCalledWith(WHISPER)
  })

  it('Given a change that kept nothing new, should stay silent', () => {
    mount()
    act(() => mocks.listeners.forEach((listener) => listener()))

    expect(mocks.show).not.toHaveBeenCalled()
  })

  it('Given the app gone, should stop listening', () => {
    act(() => mount().unmount())

    expect(mocks.listeners.size).toBe(0)
  })
})
