import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type VoiceEngine, type VoiceEngineEvents } from '../voice.types'

const mocks = vi.hoisted(() => ({
  appStateListeners: [] as Array<(state: string) => void>,
  events: null as unknown,
  engine: null as unknown,
  createVoiceEngine: vi.fn(),
}))

vi.mock('react-native', () => ({
  AppState: {
    addEventListener: (_event: string, listener: (state: string) => void) => {
      mocks.appStateListeners.push(listener)
      return { remove: () => { mocks.appStateListeners = mocks.appStateListeners.filter((l) => l !== listener) } }
    },
  },
}))
vi.mock('../engine/create-voice-engine', () => ({ createVoiceEngine: mocks.createVoiceEngine }))

import { useVoiceSession } from './use-voice-session'

type Api = ReturnType<typeof useVoiceSession>

const mount = (capability: 'cloud' | 'none' = 'cloud') => {
  const latest: { current: Api | null } = { current: null }
  const Probe = () => {
    latest.current = useVoiceSession(capability, 'es')
    return null
  }
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe))
  })
  return { api: () => latest.current as Api, renderer }
}

const events = () => mocks.events as VoiceEngineEvents

describe('[useVoiceSession]', () => {
  let engine: { [K in keyof VoiceEngine]: ReturnType<typeof vi.fn> }

  beforeEach(() => {
    mocks.appStateListeners = []
    engine = {
      start: vi.fn(async () => {}),
      stop: vi.fn(async () => {}),
      cancel: vi.fn(async () => {}),
      retry: vi.fn(async () => {}),
    }
    mocks.createVoiceEngine.mockReset().mockImplementation((_locale, next: VoiceEngineEvents) => {
      mocks.events = next
      return engine
    })
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  it('Given capability none, should not start anything', async () => {
    const { api } = mount('none')
    await act(async () => {
      await api().actions.start()
    })

    expect(mocks.createVoiceEngine).not.toHaveBeenCalled()
    expect(api().state.status).toBe('idle')
  })

  it('Given a session, should flow listening, level and final into state', async () => {
    const { api } = mount()
    await act(async () => {
      await api().actions.start()
    })
    act(() => {
      events().onListening()
      events().onLevel(0.6)
    })
    expect(api().state).toMatchObject({ status: 'listening' })
    expect(api().level).toBe(0.6)

    act(() => {
      events().onFinal('hoy me siento bien')
      events().onFinal('hoy me siento bien')
    })
    expect(api().state).toMatchObject({ status: 'done', text: 'hoy me siento bien' })
  })

  it('Given a finished session and a new start whose permission fails before listening, should not carry the earlier words', async () => {
    const { api } = mount()
    await act(async () => {
      await api().actions.start()
    })
    act(() => {
      events().onListening()
      events().onFinal('hola')
    })
    const first = api().state.session

    await act(async () => {
      await api().actions.start()
    })
    act(() => events().onError('permission-denied', false))

    expect(api().state).toMatchObject({ status: 'error', error: 'permission-denied', text: '' })
    expect(api().state.session).toBe(first + 1)
  })

  it('Given an engine stop that fails, should end the session in an error rather than leave it listening', async () => {
    engine.stop.mockRejectedValue(new Error('native'))
    const { api } = mount()
    await act(async () => {
      await api().actions.start()
    })
    act(() => events().onListening())

    await act(async () => {
      await api().actions.stop()
    })

    expect(api().state).toMatchObject({ status: 'error', error: 'provider' })
  })

  it('Given the app going to the background while listening, should stop the engine, not cancel it', async () => {
    const { api } = mount()
    await act(async () => {
      await api().actions.start()
    })
    act(() => {
      events().onListening()
      events().onLevel(0.9)
    })
    await act(async () => {
      mocks.appStateListeners.forEach((listener) => listener('background'))
    })

    expect(engine.stop).toHaveBeenCalledTimes(1)
    expect(engine.cancel).not.toHaveBeenCalled()
    expect(api().state).toMatchObject({ status: 'listening' })

    act(() => events().onFinal('a medias y sigo'))
    expect(api().state).toMatchObject({ status: 'done', text: 'a medias y sigo' })
  })

  it('Given the app going to the background while the words are being written, should leave the upload running', async () => {
    const { api } = mount()
    await act(async () => {
      await api().actions.start()
    })
    act(() => {
      events().onListening()
      events().onTranscribing()
    })
    await act(async () => {
      mocks.appStateListeners.forEach((listener) => listener('background'))
    })

    expect(engine.stop).not.toHaveBeenCalled()
    expect(engine.cancel).not.toHaveBeenCalled()
  })

  it('Given the app going to the background while the recorder is preparing after the permission was answered, should cancel the engine', async () => {
    let finishStart: () => void = () => {}
    engine.start.mockImplementation(() => new Promise<void>((resolve) => (finishStart = resolve)))
    const { api } = mount()
    let starting: Promise<void> = Promise.resolve()
    act(() => {
      starting = api().actions.start()
    })
    await act(async () => {})
    await act(async () => {
      mocks.appStateListeners.forEach((listener) => listener('background'))
    })

    expect(engine.cancel).toHaveBeenCalled()
    expect(engine.stop).not.toHaveBeenCalled()
    await act(async () => {
      finishStart()
      await starting
    })
  })

  it('Given the app reported as in the background while the permission prompt is up, should keep the start going (the engine, not the session, holds recording until the app is active)', async () => {
    let finishStart: () => void = () => {}
    engine.start.mockImplementation(() => new Promise<void>((resolve) => (finishStart = resolve)))
    const { api } = mount()
    let starting: Promise<void> = Promise.resolve()
    act(() => {
      starting = api().actions.start()
    })
    await act(async () => {})
    act(() => events().onPermissionPending(true))
    await act(async () => {
      mocks.appStateListeners.forEach((listener) => listener('background'))
    })

    expect(engine.cancel).not.toHaveBeenCalled()

    act(() => events().onPermissionPending(false))
    await act(async () => {
      finishStart()
      await starting
    })
    act(() => events().onListening())

    expect(engine.cancel).not.toHaveBeenCalled()
    expect(api().state.status).toBe('listening')
  })

  it('Given the permission answered and then the app really going to the background during preparation, should cancel the engine', async () => {
    let finishStart: () => void = () => {}
    engine.start.mockImplementation(() => new Promise<void>((resolve) => (finishStart = resolve)))
    const { api } = mount()
    let starting: Promise<void> = Promise.resolve()
    act(() => {
      starting = api().actions.start()
    })
    await act(async () => {})
    act(() => events().onPermissionPending(true))
    act(() => events().onPermissionPending(false))
    await act(async () => {
      mocks.appStateListeners.forEach((listener) => listener('background'))
    })

    expect(engine.cancel).toHaveBeenCalled()
    await act(async () => {
      finishStart()
      await starting
    })
  })

  it('Given the app only becoming inactive, should keep the session', async () => {
    const { api } = mount()
    await act(async () => {
      await api().actions.start()
    })
    act(() => events().onListening())
    await act(async () => {
      mocks.appStateListeners.forEach((listener) => listener('inactive'))
    })

    expect(api().state.status).toBe('listening')
  })

  it('Given events from a cancelled session, should ignore them', async () => {
    const { api } = mount()
    await act(async () => {
      await api().actions.start()
    })
    const staleEvents = events()
    await act(async () => {
      await api().actions.cancel()
    })
    act(() => staleEvents.onFinal('late words'))

    expect(api().state.status).toBe('idle')
  })

  it('Given unmount mid-session, should cancel the engine', async () => {
    const { api, renderer } = mount()
    await act(async () => {
      await api().actions.start()
    })
    act(() => renderer.unmount())

    expect(engine.cancel).toHaveBeenCalled()
  })

  it('Given a cloud error that allows a retry, should hand retry to the engine', async () => {
    const { api } = mount()
    await act(async () => {
      await api().actions.start()
    })
    act(() => events().onError('provider', true))
    await act(async () => {
      await api().actions.retry()
    })

    expect(api().state).toMatchObject({ status: 'error', canRetry: true })
    expect(engine.retry).toHaveBeenCalledTimes(1)
  })
})
