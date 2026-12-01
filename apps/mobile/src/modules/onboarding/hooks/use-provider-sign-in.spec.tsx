import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.stubGlobal('__DEV__', false)

const mocks = vi.hoisted(() => ({
  googleSignIn: vi.fn(),
  googleSignOut: vi.fn(async () => {}),
  signInWithApple: vi.fn(),
  adoptSession: vi.fn(async () => {}),
  noteProviderName: vi.fn(),
  apiPost: vi.fn(async () => ({ user: { id: 'user-1' } })),
  consumeLastAuthError: vi.fn(() => null as string | null),
  hazeShow: vi.fn(),
}))

vi.mock('@react-native-google-signin/google-signin', () => ({
  GoogleSignin: { signIn: mocks.googleSignIn, signOut: mocks.googleSignOut },
  statusCodes: {
    SIGN_IN_CANCELLED: 'SIGN_IN_CANCELLED',
    IN_PROGRESS: 'IN_PROGRESS',
    PLAY_SERVICES_NOT_AVAILABLE: 'PLAY_SERVICES_NOT_AVAILABLE',
  },
}))

vi.mock('../../../common/components', () => ({}))

vi.mock('../../language', () => ({}))

vi.mock('../../../core/services/auth', () => ({
  adoptSession: mocks.adoptSession,
  noteProviderName: mocks.noteProviderName,
  apiClient: { post: mocks.apiPost },
  authStore: { consumeLastAuthError: mocks.consumeLastAuthError },
  signInWithApple: mocks.signInWithApple,
}))

import { useProviderSignIn } from './use-provider-sign-in'

type Api = ReturnType<typeof useProviderSignIn>

const haze = { show: mocks.hazeShow } as unknown as Parameters<
  typeof useProviderSignIn
>[0]['haze']

const renderHook = () => {
  const captured: { current: Api | null } = { current: null }
  const Probe = () => {
    captured.current = useProviderSignIn({
      locale: 'en',
      haze,
      t: ((id: string) => id) as Parameters<typeof useProviderSignIn>[0]['t'],
      resumedProvider: 'apple',
    })
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return captured as { current: Api }
}

const codedError = (code: string): Error & { code: string } =>
  Object.assign(new Error(code), { code })

const deferred = <T,>() => {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((res) => {
    resolve = res
  })
  return { promise, resolve }
}

describe('[useProviderSignIn]', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.clearAllMocks()
    mocks.consumeLastAuthError.mockReturnValue(null)
    mocks.googleSignIn.mockResolvedValue({
      type: 'success',
      data: { idToken: 'id', user: { name: 'Lucía García' } },
    })
    mocks.signInWithApple.mockResolvedValue({})
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given the user backs out of the Apple sheet, should say so gently and let it pass on its own', async () => {
    mocks.signInWithApple.mockRejectedValue(codedError('ERR_REQUEST_CANCELED'))
    const hook = renderHook()

    await act(async () => {
      await hook.current.start('apple')
    })

    expect(hook.current.error).toEqual({ provider: 'apple', kind: 'cancelled' })
    expect(mocks.hazeShow).not.toHaveBeenCalled()

    act(() => {
      vi.advanceTimersByTime(2499)
    })
    expect(hook.current.error).not.toBeNull()

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(hook.current.error).toBeNull()
  })

  it('Given Apple sign-in fails on the network, should breathe a haze and leave the screen unmarked', async () => {
    mocks.signInWithApple.mockRejectedValue(codedError('ERR_NETWORK'))
    const hook = renderHook()

    await act(async () => {
      await hook.current.start('apple')
    })

    expect(mocks.hazeShow).toHaveBeenCalledTimes(1)
    expect(hook.current.error).toBeNull()
  })

  it('Given Google sign-in fails on the network, should breathe a haze and leave the screen unmarked', async () => {
    mocks.googleSignIn.mockRejectedValue(codedError('PLAY_SERVICES_NOT_AVAILABLE'))
    const hook = renderHook()

    await act(async () => {
      await hook.current.start('google')
    })

    expect(mocks.hazeShow).toHaveBeenCalledTimes(1)
    expect(hook.current.error).toBeNull()
  })

  it('Given Apple fails for any other reason, should hold a generic note against Apple', async () => {
    mocks.signInWithApple.mockRejectedValue(new Error('boom'))
    const hook = renderHook()

    await act(async () => {
      await hook.current.start('apple')
    })

    expect(hook.current.error).toEqual({ provider: 'apple', kind: 'generic' })
  })

  it('Given Google fails for any other reason, should hold a generic note against Google', async () => {
    mocks.googleSignIn.mockRejectedValue(new Error('boom'))
    const hook = renderHook()

    await act(async () => {
      await hook.current.start('google')
    })

    expect(hook.current.error).toEqual({ provider: 'google', kind: 'generic' })
  })

  it('Given the user cancels the Google sheet, should say so gently rather than report a failure', async () => {
    mocks.googleSignIn.mockResolvedValue({ type: 'cancelled' })
    const hook = renderHook()

    await act(async () => {
      await hook.current.start('google')
    })

    expect(hook.current.error).toEqual({ provider: 'google', kind: 'cancelled' })
  })

  it('Given an Apple sign-in is in flight, should mark only Apple as pending', async () => {
    const inFlight = deferred<Record<string, never>>()
    mocks.signInWithApple.mockReturnValue(inFlight.promise)
    const hook = renderHook()

    let started: Promise<void> = Promise.resolve()
    act(() => {
      started = hook.current.start('apple')
    })

    expect(hook.current.pending).toBe('apple')

    await act(async () => {
      inFlight.resolve({})
      await started
    })

    expect(hook.current.pending).toBeNull()
  })

  it('Given a sign-in is already in flight, should ignore a press on the other provider', async () => {
    const inFlight = deferred<Record<string, never>>()
    mocks.signInWithApple.mockReturnValue(inFlight.promise)
    const hook = renderHook()

    let started: Promise<void> = Promise.resolve()
    act(() => {
      started = hook.current.start('apple')
    })

    await act(async () => {
      await hook.current.start('google')
    })

    expect(mocks.googleSignIn).not.toHaveBeenCalled()
    expect(hook.current.pending).toBe('apple')

    await act(async () => {
      inFlight.resolve({})
      await started
    })
  })

  it('Given Google signs in, should note the name Google handed over for this account before the session is adopted', async () => {
    const hook = renderHook()

    await act(async () => {
      await hook.current.start('google')
    })

    expect(mocks.noteProviderName).toHaveBeenCalledWith('user-1', 'Lucía García')
    expect(mocks.noteProviderName.mock.invocationCallOrder[0]).toBeLessThan(
      mocks.adoptSession.mock.invocationCallOrder[0]!,
    )
  })

  it('Given the app was relaunched after an auth failure, should surface it against the provider offered first', async () => {
    mocks.consumeLastAuthError.mockReturnValue('APPLE_TOKEN_INVALID')
    const hook = renderHook()

    expect(hook.current.error).toEqual({ provider: 'apple', kind: 'generic' })
  })
})
