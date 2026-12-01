import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'
import { clearQueryStore } from '@tides/react-kit'

const mocks = vi.hoisted(() => ({ get: vi.fn() }))

vi.mock('@tides/ui/hooks/use-platform-feature', () => ({ usePlatformFeature: () => true }))
vi.mock('react-native', () => ({
  AppState: { addEventListener: () => ({ remove: () => {} }) },
}))
vi.mock('react-native-reanimated', () => ({
  Easing: new Proxy({}, { get: () => () => ({}) }),
}))
vi.mock('@sentry/react-native', () => ({ captureMessage: () => {} }))
vi.mock('../../../core/services/auth', () => ({
  apiClient: { get: (...args: unknown[]) => mocks.get(...args) },
  useAuth: () => ({ user: { id: 'u1' } }),
}))
vi.mock('../../../core/services/cache', () => ({
  currentInsightCache: { write: () => {} },
  weeklyReflectionCache: { write: () => {} },
}))
vi.mock('../../language/language-context', () => ({ useLanguageContext: () => ({ language: 'es' }) }))
vi.mock('./use-today-entry', () => ({ useTodayEntry: () => ({ data: null }) }))

import { bringsFirstWords, refreshReadingOnFirstWords } from './first-words-reading'
import { useInsightPoller } from './use-insight-poller'

const reading = (id: string, title: string): Models.InsightItem => ({
  id,
  userId: 'u1',
  moodEntryId: 'e1',
  cadence: 'daily',
  source: 'ai',
  locale: 'es',
  title,
  body: 'Algo se movió hoy.',
  createdAt: '2026-10-26T09:00:05.000Z',
})

const WORDLESS = reading('insight-wordless', 'Un día sin palabras.')
const WITH_WORDS = reading('insight-words', 'La reunión de los jueves.')

let shown: Models.InsightItem | null = null

const Probe = () => {
  shown = useInsightPoller('e1').insight
  return null
}

const deferred = <T,>() => {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((settle) => {
    resolve = settle
  })
  return { promise, resolve }
}

const advance = async (ms: number): Promise<void> => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms)
  })
}

const mountOnWordlessReading = async (): Promise<TestRenderer.ReactTestRenderer> => {
  mocks.get.mockResolvedValueOnce(WORDLESS)
  let renderer!: TestRenderer.ReactTestRenderer
  await act(async () => {
    renderer = TestRenderer.create(createElement(Probe))
  })
  expect(shown?.id).toBe(WORDLESS.id)
  return renderer
}

describe('[bringsFirstWords]', () => {
  it('Given a blank or space-only page that now holds words, should count them as first words', () => {
    expect(bringsFirstWords('', 'Hoy.')).toBe(true)
    expect(bringsFirstWords(' \n', 'Hoy.')).toBe(true)
  })

  it('Given words on a page that had words, or spaces on a blank page, should not', () => {
    expect(bringsFirstWords('Ayer.', 'Ayer. Hoy.')).toBe(false)
    expect(bringsFirstWords('', '  ')).toBe(false)
  })
})

describe('[refreshReadingOnFirstWords] the day page reading', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 9, 26, 9, 0, 0))
    clearQueryStore()
    mocks.get.mockReset()
    shown = null
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given the wordless reading on the page when first words are saved, should drop it at once so the slip waits', async () => {
    const renderer = await mountOnWordlessReading()
    const reply = deferred<Models.InsightItem | null>()
    mocks.get.mockReturnValue(reply.promise)

    await act(async () => {
      refreshReadingOnFirstWords('', { id: 'e1', reflection: 'La reunión.' })
    })

    expect(shown).toBeNull()
    reply.resolve(null)
    renderer.unmount()
  })

  it('Given words first added late in the wordless reading’s poll window, should keep waiting long enough for the new reading to land', async () => {
    const renderer = await mountOnWordlessReading()
    await advance(25_000)
    mocks.get.mockResolvedValue(null)

    await act(async () => {
      refreshReadingOnFirstWords('', { id: 'e1', reflection: 'La reunión.' })
    })
    await advance(12_000)
    expect(shown).toBeNull()

    mocks.get.mockResolvedValue(WITH_WORDS)
    await advance(2_000)

    expect(shown?.id).toBe(WITH_WORDS.id)
    renderer.unmount()
  })

  it('Given more words on a page that already had words, should leave its reading untouched', async () => {
    const renderer = await mountOnWordlessReading()
    const callsBefore = mocks.get.mock.calls.length

    await act(async () => {
      refreshReadingOnFirstWords('Ayer.', { id: 'e1', reflection: 'Ayer. Hoy.' })
    })

    expect(shown?.id).toBe(WORDLESS.id)
    expect(mocks.get.mock.calls.length).toBe(callsBefore)
    renderer.unmount()
  })
})
