import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { NotifyPrefsProvider, useNotifyPrefsContext } from './notify-prefs-provider'

const mocks = vi.hoisted(() => ({
  useNotifyPrefs: vi.fn(),
}))

vi.mock('../use-notify-prefs', () => ({
  useNotifyPrefs: mocks.useNotifyPrefs,
}))

describe('[NotifyPrefsProvider]', () => {
  it('Given two consumers under one provider, should instantiate the underlying hook exactly once and share the same value', () => {
    const value = {
      prefs: { master: true },
      loaded: true,
      permissionGranted: true,
      permission: 'granted',
      requestPermission: vi.fn(),
      update: vi.fn(),
    } as never
    mocks.useNotifyPrefs.mockReturnValue(value)

    const seen: unknown[] = []
    const Consumer = () => {
      seen.push(useNotifyPrefsContext())
      return null
    }

    act(() => {
      TestRenderer.create(
        createElement(
          NotifyPrefsProvider,
          null,
          createElement(Consumer),
          createElement(Consumer),
        ),
      )
    })

    expect(mocks.useNotifyPrefs).toHaveBeenCalledTimes(1)
    expect(seen).toHaveLength(2)
    expect(seen[0]).toBe(seen[1])
    expect(seen[0]).toEqual(value)
  })

  it('Given the underlying hook returns a fresh object literal with unchanged fields, should keep the same memoized context object', () => {
    const prefs = { master: true }
    const requestPermission = vi.fn()
    const update = vi.fn()
    mocks.useNotifyPrefs.mockImplementation(() => ({
      prefs,
      loaded: true,
      permissionGranted: true,
      permission: 'granted',
      requestPermission,
      update,
    }))

    const seen: unknown[] = []
    const Consumer = () => {
      seen.push(useNotifyPrefsContext())
      return null
    }

    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(
        createElement(NotifyPrefsProvider, null, createElement(Consumer)),
      )
    })
    act(() => {
      renderer.update(createElement(NotifyPrefsProvider, null, createElement(Consumer)))
    })

    expect(seen[0]).toBe(seen[1])
  })

  it('Given a consumer rendered outside any provider, should throw rather than silently instantiate a second, independent hook', () => {
    mocks.useNotifyPrefs.mockReturnValue({})
    const Consumer = () => {
      useNotifyPrefsContext()
      return null
    }

    expect(() => {
      act(() => {
        TestRenderer.create(createElement(Consumer))
      })
    }).toThrow(/NotifyPrefsProvider/)
  })
})
