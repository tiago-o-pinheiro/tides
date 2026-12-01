import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  captureException: vi.fn(),
  activeLocale: null as 'en' | 'es' | 'pt-br' | null,
  deviceLocale: 'en',
  persistedLanguage: vi.fn(async (): Promise<'en' | 'es' | 'pt-br' | null> => null),
  reduceMotion: false,
  opacityValues: [] as number[],
  timing: vi.fn(() => ({ start: vi.fn(), stop: vi.fn() })),
  removeMotionListener: vi.fn(),
}))

vi.mock('@sentry/react-native', () => ({ captureException: mocks.captureException }))
vi.mock('../../../modules/language/active-language', () => ({
  getActiveLanguageIfSet: () => mocks.activeLocale,
}))
vi.mock('../../../modules/language/language-storage', () => ({
  getPersistedLanguage: mocks.persistedLanguage,
}))
vi.mock('../../../modules/language/pick-locale', () => ({
  pickLocale: () => mocks.deviceLocale,
}))

vi.mock('react-native-reanimated', () => {
  throw new Error('The root fallback must not import Reanimated')
})

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: { children?: ReactNode }) =>
    createElement(name, props, props.children)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    Pressable: primitive('Pressable'),
    Animated: {
      View: primitive('AnimatedView'),
      Value: class {
        constructor(public value: number) {}
        setValue = (next: number) => {
          this.value = next
          mocks.opacityValues.push(next)
        }
      },
      timing: mocks.timing,
    },
    Easing: { bezier: () => 'gentle-bezier' },
    AccessibilityInfo: {
      isReduceMotionEnabled: async () => mocks.reduceMotion,
      addEventListener: () => ({ remove: mocks.removeMotionListener }),
    },
    StyleSheet: { create: (styles: unknown) => styles },
  }
})

import { RootErrorBoundary } from './root-error-boundary'

const renderFailure = async (renderChild: () => ReactNode) => {
  let renderer!: TestRenderer.ReactTestRenderer
  await act(async () => {
    renderer = TestRenderer.create(
      createElement(RootErrorBoundary, null, renderChild()),
    )
  })
  return renderer
}

describe('[RootErrorBoundary]', () => {
  let consoleError: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    vi.clearAllMocks()
    mocks.activeLocale = null
    mocks.deviceLocale = 'en'
    mocks.reduceMotion = false
    mocks.opacityValues = []
    mocks.persistedLanguage.mockResolvedValue(null)
    consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    consoleError.mockRestore()
  })

  it('Given a child render error, should capture it and show only the quiet fallback above every provider', async () => {
    const error = new Error('render broke')
    const Crash = () => {
      throw error
    }
    const renderer = await renderFailure(() => createElement(Crash))

    expect(mocks.captureException).toHaveBeenCalledExactlyOnceWith(error)
    expect(renderer.root.findAllByType('Text' as never).map((node) => node.children.join(''))).toEqual([
      "This didn’t quite open.",
      'Try again',
    ])
    expect(renderer.root.findByType('Pressable' as never).props.accessibilityLabel).toBe(
      'Open this again.',
    )
    expect(renderer.root.findAllByType('Text' as never)[0]?.props.maxFontSizeMultiplier).toBe(1.4)
  })

  it('Given a retry, should remount the child; a second fault returns the same screen, and a later retry can recover', async () => {
    let shouldThrow = true
    let mounts = 0
    const Child = () => {
      mounts += 1
      if (shouldThrow) throw new Error('still broken')
      return createElement('Ready')
    }
    const renderer = await renderFailure(() => createElement(Child))
    const firstAttemptRenders = mounts

    act(() => {
      renderer.root.findByType('Pressable' as never).props.onPress()
    })
    expect(mounts).toBeGreaterThan(firstAttemptRenders)
    const secondAttemptRenders = mounts
    expect(renderer.root.findAllByType('Text' as never)[0]?.children.join('')).toBe(
      "This didn’t quite open.",
    )
    expect(mocks.captureException).toHaveBeenCalledTimes(2)

    shouldThrow = false
    act(() => {
      renderer.root.findByType('Pressable' as never).props.onPress()
    })

    expect(mounts).toBeGreaterThan(secondAttemptRenders)
    expect(renderer.root.findAllByType('Ready' as never)).toHaveLength(1)
    expect(renderer.root.findAllByType('Pressable' as never)).toHaveLength(0)
  })

  it('Given the language provider failed, should start with device Spanish and take persisted Portuguese without a provider', async () => {
    mocks.deviceLocale = 'es'
    let resolvePersisted!: (locale: 'pt-br') => void
    mocks.persistedLanguage.mockReturnValue(
      new Promise((resolve) => {
        resolvePersisted = resolve
      }),
    )
    const Crash = () => {
      throw new Error('provider broke')
    }
    const renderer = await renderFailure(() => createElement(Crash))

    expect(renderer.root.findAllByType('Text' as never).map((node) => node.children.join(''))).toEqual([
      'Esto no llegó a abrirse.',
      'Volver a intentarlo',
    ])

    await act(async () => {
      resolvePersisted('pt-br')
    })

    expect(renderer.root.findAllByType('Text' as never).map((node) => node.children.join(''))).toEqual([
      'Isto não chegou a abrir.',
      'Tentar de novo',
    ])
    expect(renderer.root.findByType('Pressable' as never).props.accessibilityLabel).toBe(
      'Abrir isto de novo.',
    )
  })

  it('Given English was chosen on a Spanish device and storage now fails, should keep the known active English', async () => {
    mocks.activeLocale = 'en'
    mocks.deviceLocale = 'es'
    mocks.persistedLanguage.mockRejectedValue(new Error('SecureStore unavailable'))
    const Crash = () => {
      throw new Error('provider broke')
    }
    const renderer = await renderFailure(() => createElement(Crash))

    expect(renderer.root.findAllByType('Text' as never).map((node) => node.children.join(''))).toEqual([
      "This didn’t quite open.",
      'Try again',
    ])
  })

  it('Given reduced motion, should show the fallback at full opacity without running a fade', async () => {
    mocks.reduceMotion = true
    const Crash = () => {
      throw new Error('fault')
    }
    await renderFailure(() => createElement(Crash))

    expect(mocks.opacityValues).toContain(1)
    expect(mocks.timing).not.toHaveBeenCalled()
  })

  it('Given ordinary motion, should use the gentle native opacity fade and no moving transform', async () => {
    const Crash = () => {
      throw new Error('fault')
    }
    const renderer = await renderFailure(() => createElement(Crash))

    expect(mocks.timing).toHaveBeenCalledWith(expect.anything(), {
      toValue: 1,
      duration: 220,
      easing: 'gentle-bezier',
      useNativeDriver: true,
    })
    expect(renderer.root.findByType('AnimatedView' as never).props.style).toEqual([
      expect.objectContaining({ alignItems: 'center' }),
      { opacity: expect.anything() },
    ])
  })
})
