import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.stubGlobal('__DEV__', false)

const mocks = vi.hoisted(() => ({
  watchAppleRevocation: vi.fn(),
  teardown: vi.fn(),
}))

vi.mock('./apple-revocation', () => ({
  watchAppleRevocation: mocks.watchAppleRevocation,
}))

import { useAppleRevocation } from './use-apple-revocation'

const Probe = () => {
  useAppleRevocation()
  return null
}

const mount = () => {
  let tree: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    tree = TestRenderer.create(createElement(Probe))
  })
  return tree as unknown as TestRenderer.ReactTestRenderer
}

describe('[useAppleRevocation]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.watchAppleRevocation.mockReturnValue(mocks.teardown)
  })

  it('Given the authed shell mounts, should start watching once and keep watching across re-renders', () => {
    const tree = mount()

    act(() => {
      tree.update(createElement(Probe))
    })

    expect(mocks.watchAppleRevocation).toHaveBeenCalledTimes(1)
    expect(mocks.teardown).not.toHaveBeenCalled()
  })

  it('Given the shell unmounts, should stop watching rather than leave the listener behind', () => {
    const tree = mount()

    act(() => {
      tree.unmount()
    })

    expect(mocks.teardown).toHaveBeenCalledTimes(1)
  })
})
