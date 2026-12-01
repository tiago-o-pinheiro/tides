import { describe, expect, it, vi, beforeEach } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { clearQueryStore, setQueryData } from '@tides/react-kit'
import { type SupportedLocale } from '@tides/translations'

const getMock = vi.fn()
const postMock = vi.fn()
const horoscopeWriteMock = vi.fn()

let currentUserId = 'u1'
let currentLanguage: SupportedLocale = 'es'

const users = new Map<string, { id: string }>()
const userFor = (id: string): { id: string } => {
  const existing = users.get(id)
  if (existing) return existing
  const created = { id }
  users.set(id, created)
  return created
}

vi.mock('react-native', () => ({
  InteractionManager: {
    runAfterInteractions: (callback: () => void) => {
      callback()
      return { cancel: () => {} }
    },
  },
}))

vi.mock('../../../core/services/auth', () => ({
  apiClient: {
    get: (...args: unknown[]) => getMock(...args),
    post: (...args: unknown[]) => postMock(...args),
  },
  useAuth: () => ({ user: userFor(currentUserId) }),
}))

vi.mock('../../../core/services/cache', () => ({
  weeklyHoroscopeCache: { write: (...args: unknown[]) => horoscopeWriteMock(...args) },
}))

vi.mock('../../language/language-context', () => ({
  useLanguageContext: () => ({ language: currentLanguage }),
}))

vi.mock('../you/lib/has-natal-inputs', () => ({
  readNatalInputs: () => null,
}))

vi.mock('@tides/astro', () => ({
  getNatalChartFromBirthData: () => ({ tier: 'full' }),
}))

vi.mock('@tides/insights', () => ({
  buildWeeklyDigest: () => ({ tier: 'full', transits: [] }),
}))

import { useWeeklyHoroscope, type UseWeeklyHoroscopeResult } from './use-weekly-horoscope'

let observed: UseWeeklyHoroscopeResult | null = null
let releaseGet: (() => void) | null = null

const Probe = ({ enabled }: { enabled: boolean }) => {
  observed = useWeeklyHoroscope(enabled)
  return null
}

const drainMicrotasks = async (): Promise<void> => {
  for (let tick = 0; tick < 8; tick += 1) {
    await act(async () => {
      await Promise.resolve()
    })
  }
}

// The GET is held open so the loading render commits on its own before the
// resolved render does — a synchronously-resolved fetch coalesces the two and
// the dispatch effect never sees the isSuccess transition a device would.
const answerGet = async (): Promise<void> => {
  const release = releaseGet
  releaseGet = null
  if (release) {
    await act(async () => {
      release()
      await Promise.resolve()
    })
  }
  await drainMicrotasks()
}

const mount = async (enabled = true): Promise<TestRenderer.ReactTestRenderer> => {
  let renderer!: TestRenderer.ReactTestRenderer
  await act(async () => {
    renderer = TestRenderer.create(createElement(Probe, { enabled }))
  })
  await answerGet()
  return renderer
}

const unmount = async (renderer: TestRenderer.ReactTestRenderer): Promise<void> => {
  await act(async () => {
    renderer.unmount()
  })
}

const runRetry = async (): Promise<void> => {
  let pending!: Promise<void>
  await act(async () => {
    pending = observed!.retry()
  })
  await answerGet()
  await pending
}

describe('[useWeeklyHoroscope]', () => {
  beforeEach(() => {
    clearQueryStore()
    getMock.mockReset()
    postMock.mockReset()
    releaseGet = null
    getMock.mockImplementation(
      () =>
        new Promise<null>((resolve) => {
          releaseGet = () => resolve(null)
        }),
    )
    postMock.mockResolvedValue(null)
    horoscopeWriteMock.mockReset()
    currentLanguage = 'es'
    observed = null
  })

  it('Given a dispatch that left the week marked, should not re-dispatch on its own', async () => {
    currentUserId = 'stuck-user'

    const first = await mount()
    expect(postMock).toHaveBeenCalledTimes(1)
    await unmount(first)

    const second = await mount()
    expect(postMock).toHaveBeenCalledTimes(1)
    expect(observed?.status).toBe('pending')
    await unmount(second)
  })

  it('Given a dispatch that left the week marked, retry should let the week dispatch again', async () => {
    currentUserId = 'retry-user'

    const renderer = await mount()
    expect(postMock).toHaveBeenCalledTimes(1)

    await runRetry()

    expect(postMock).toHaveBeenCalledTimes(2)
    await unmount(renderer)
  })

  it('Given retry in one language, should leave another language marked week untouched', async () => {
    currentUserId = 'multi-locale-user'

    currentLanguage = 'es'
    const spanish = await mount()
    expect(postMock).toHaveBeenCalledTimes(1)
    await unmount(spanish)

    currentLanguage = 'pt-br'
    const portuguese = await mount()
    expect(postMock).toHaveBeenCalledTimes(2)

    await runRetry()
    expect(postMock).toHaveBeenCalledTimes(3)
    await unmount(portuguese)

    currentLanguage = 'es'
    const spanishAgain = await mount()
    expect(postMock).toHaveBeenCalledTimes(3)
    await unmount(spanishAgain)
  })

  it('Given retry in one account, should leave another account marked week untouched', async () => {
    currentUserId = 'account-a'
    const accountA = await mount()
    expect(postMock).toHaveBeenCalledTimes(1)
    await unmount(accountA)

    currentUserId = 'account-b'
    const accountB = await mount()
    expect(postMock).toHaveBeenCalledTimes(2)

    await runRetry()
    expect(postMock).toHaveBeenCalledTimes(3)
    await unmount(accountB)

    currentUserId = 'account-a'
    const accountAAgain = await mount()
    expect(postMock).toHaveBeenCalledTimes(3)
    await unmount(accountAAgain)
  })

  it('Given the store already holds a horoscope and the astrology layer is then off, should not write it to the cache', async () => {
    currentUserId = 'layer-off-user'
    setQueryData(
      ['insight', 'current', 'horoscope', 'layer-off-user', 'es'],
      { id: 'horoscope-1', title: 'La semana', body: 'Cuerpo' },
    )

    const renderer = await mount(false)

    expect(getMock).not.toHaveBeenCalled()
    expect(horoscopeWriteMock).not.toHaveBeenCalled()
    await unmount(renderer)
  })

  it('Given the hook is disabled, retry should neither fetch nor dispatch', async () => {
    currentUserId = 'disabled-user'

    const renderer = await mount(false)
    expect(getMock).not.toHaveBeenCalled()
    expect(postMock).not.toHaveBeenCalled()

    await runRetry()

    expect(getMock).not.toHaveBeenCalled()
    expect(postMock).not.toHaveBeenCalled()
    expect(observed?.status).toBe('absent')
    await unmount(renderer)
  })
})
