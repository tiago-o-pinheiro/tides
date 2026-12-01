import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  registerRootComponent: vi.fn(),
  sentryInit: vi.fn(),
  widgetRegistration: vi.fn(),
  splashOptions: vi.fn(),
  initialScheme: 'dark' as 'dark' | 'light',
}))

vi.stubGlobal('__DEV__', false)

vi.mock('expo', () => ({ registerRootComponent: mocks.registerRootComponent }))
vi.mock('expo-splash-screen', () => ({ setOptions: mocks.splashOptions }))
vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t: number) => t } }))
vi.mock('react-native', () => ({ Platform: { OS: 'ios' } }))
vi.mock('@sentry/react-native', () => ({
  init: mocks.sentryInit,
  wrap: (component: unknown) => component,
}))
vi.mock('./src/core/app/App', () => ({
  App: () => createElement('App'),
}))
vi.mock('./src/core/app/root-error-boundary', () => ({
  RootErrorBoundary: ({ children }: { children: ReactNode }) =>
    createElement('RootErrorBoundary', null, children),
}))
vi.mock('./src/core/app/theme-host', () => ({
  ThemeHost: ({ children }: { children: ReactNode }) => createElement('ThemeHost', null, children),
  resolveInitialTheme: () => ({ scheme: mocks.initialScheme, isPinned: mocks.initialScheme === 'light' }),
}))
vi.mock('./src/modules/widget', () => ({
  registerTidesWidgetTaskHandler: mocks.widgetRegistration,
}))

const loadEntryIn = async (scheme: 'dark' | 'light') => {
  mocks.initialScheme = scheme
  mocks.splashOptions.mockClear()
  vi.resetModules()
  await import('./index')
}

await import('./index')

describe('[mobile entry]', () => {
  it('Given Expo mounts the registered root, should put the error boundary above App and its providers', () => {
    const Registered = mocks.registerRootComponent.mock.calls[0]?.[0]
    expect(Registered).toBeDefined()
    let renderer!: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(createElement(Registered))
    })

    const boundary = renderer.root.findByType('RootErrorBoundary' as never)
    expect(boundary.findAllByType('App' as never)).toHaveLength(1)
  })

  it('Given a Light person hits a crash, should keep even the error boundary inside the theme', () => {
    const Registered = mocks.registerRootComponent.mock.calls[0]?.[0]
    let renderer!: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(createElement(Registered))
    })

    const host = renderer.root.findByType('ThemeHost' as never)
    expect(host.findAllByType('RootErrorBoundary' as never)).toHaveLength(1)
  })

  it('Given the app opens in Light, should fade the splash over 260ms so it reads as dawn, not a flash', async () => {
    await loadEntryIn('light')
    expect(mocks.splashOptions).toHaveBeenCalledWith({ fade: true, duration: 260 })
  })

  it('Given Sentry starts, should scrub every breadcrumb and event before it leaves the phone', async () => {
    const { scrubBreadcrumb, scrubEvent } = await import('./src/core/app/sentry-scrub')
    const options = mocks.sentryInit.mock.calls.at(-1)?.[0] as Record<string, unknown>

    expect(options.beforeBreadcrumb).toBe(scrubBreadcrumb)
    expect(options.beforeSend).toBe(scrubEvent)
    expect(options.sendDefaultPii).toBe(false)
  })

  it('Given the app opens in Dark, should leave the splash exactly as it was', async () => {
    await loadEntryIn('dark')
    expect(mocks.splashOptions).not.toHaveBeenCalled()
  })
})
