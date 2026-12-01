import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  platform: { OS: 'ios' as 'ios' | 'android' },
  configure: vi.fn(),
  captureMessage: vi.fn(),
}))

vi.mock('react-native', () => ({ Platform: mocks.platform }))

vi.mock('@sentry/react-native', () => ({ captureMessage: mocks.captureMessage }))

vi.mock('@react-native-google-signin/google-signin', () => ({
  GoogleSignin: { configure: mocks.configure },
}))

const WEB_CLIENT_ID = 'web-client-id.apps.googleusercontent.com'
const IOS_CLIENT_ID = 'ios-client-id.apps.googleusercontent.com'

const loadFreshModule = async () => {
  vi.resetModules()
  return import('./google-client')
}

const lastConfigureParams = (): Record<string, unknown> =>
  mocks.configure.mock.calls.at(-1)?.[0] as Record<string, unknown>

const capturedTags = (): Record<string, unknown> => {
  const [, options] = mocks.captureMessage.mock.calls[0] as [
    string,
    { tags: Record<string, unknown> },
  ]
  return options.tags
}

describe('[configureGoogleSignIn]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubEnv('EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID', WEB_CLIENT_ID)
    vi.stubEnv('EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID', undefined)
    vi.stubGlobal('__DEV__', true)
    mocks.platform.OS = 'ios'
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('Given iOS with both client ids set, should pass iosClientId to configure', async () => {
    vi.stubEnv('EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID', IOS_CLIENT_ID)
    const { configureGoogleSignIn } = await loadFreshModule()

    configureGoogleSignIn()

    expect(mocks.configure).toHaveBeenCalledTimes(1)
    expect(lastConfigureParams()).toEqual({
      webClientId: WEB_CLIENT_ID,
      iosClientId: IOS_CLIENT_ID,
      offlineAccess: false,
    })
    expect(mocks.captureMessage).not.toHaveBeenCalled()
  })

  it('Given iOS with only the web client id, should still configure without iosClientId and warn', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { configureGoogleSignIn } = await loadFreshModule()

    configureGoogleSignIn()

    expect(mocks.configure).toHaveBeenCalledTimes(1)
    expect(lastConfigureParams()).not.toHaveProperty('iosClientId')
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID'),
    )
  })

  it('Given iOS with an empty iOS client id, should treat it as absent', async () => {
    vi.stubEnv('EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID', '')
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { configureGoogleSignIn } = await loadFreshModule()

    configureGoogleSignIn()

    expect(lastConfigureParams()).not.toHaveProperty('iosClientId')
  })

  it('Given Android with the iOS client id set, should not pass iosClientId and should not warn', async () => {
    mocks.platform.OS = 'android'
    vi.stubEnv('EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID', IOS_CLIENT_ID)
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { configureGoogleSignIn } = await loadFreshModule()

    configureGoogleSignIn()

    expect(lastConfigureParams()).toEqual({
      webClientId: WEB_CLIENT_ID,
      offlineAccess: false,
    })
    expect(warn).not.toHaveBeenCalled()
    expect(mocks.captureMessage).not.toHaveBeenCalled()
  })

  it('Given Android without an iOS client id, should not warn', async () => {
    mocks.platform.OS = 'android'
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { configureGoogleSignIn } = await loadFreshModule()

    configureGoogleSignIn()

    expect(mocks.configure).toHaveBeenCalledTimes(1)
    expect(warn).not.toHaveBeenCalled()
    expect(mocks.captureMessage).not.toHaveBeenCalled()
  })

  it('Given the web client id is missing, should not configure and should warn', async () => {
    vi.stubEnv('EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID', undefined)
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { configureGoogleSignIn } = await loadFreshModule()

    configureGoogleSignIn()

    expect(mocks.configure).not.toHaveBeenCalled()
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID'),
    )
  })

  it('Given configure already ran, should treat a second call as a no-op', async () => {
    vi.stubEnv('EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID', IOS_CLIENT_ID)
    const { configureGoogleSignIn } = await loadFreshModule()

    configureGoogleSignIn()
    configureGoogleSignIn()

    expect(mocks.configure).toHaveBeenCalledTimes(1)
  })

  it('Given iOS without an iOS client id, should report the missing id to Sentry once', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { configureGoogleSignIn } = await loadFreshModule()

    configureGoogleSignIn()
    configureGoogleSignIn()

    expect(mocks.captureMessage).toHaveBeenCalledTimes(1)
    const [message, options] = mocks.captureMessage.mock.calls[0] as [
      string,
      { level: string },
    ]
    expect(message).toContain('iOS client id')
    expect(options.level).toBe('error')
    expect(capturedTags()).toEqual({
      operation: 'google-signin-configure',
      reason: 'missing-ios-client-id',
      platform: 'ios',
      envVarName: 'EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID',
    })
  })

  it('Given the web client id is missing, should report to Sentry once across repeated calls', async () => {
    vi.stubEnv('EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID', undefined)
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { configureGoogleSignIn } = await loadFreshModule()

    configureGoogleSignIn()
    configureGoogleSignIn()

    expect(mocks.configure).not.toHaveBeenCalled()
    expect(mocks.captureMessage).toHaveBeenCalledTimes(1)
    expect(capturedTags()).toEqual({
      operation: 'google-signin-configure',
      reason: 'missing-web-client-id',
      platform: 'ios',
      envVarName: 'EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID',
    })
  })

  it('Given a production build on iOS without an iOS client id, should report without warning', async () => {
    vi.stubGlobal('__DEV__', false)
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { configureGoogleSignIn } = await loadFreshModule()

    configureGoogleSignIn()

    expect(warn).not.toHaveBeenCalled()
    expect(mocks.captureMessage).toHaveBeenCalledTimes(1)
    expect(mocks.configure).toHaveBeenCalledTimes(1)
  })
})
