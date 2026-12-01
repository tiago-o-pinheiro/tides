import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { clearQueryStore, setQueryData } from '@tides/react-kit'
import { type Models } from '@tides/models'

const env = vi.hoisted(() => ({
  userId: 'u1', language: 'en', cached: null as unknown, hydrate: null as null | (() => void), fetch: vi.fn(),
}))
vi.mock('../../../../../core/services/auth', () => ({
  useAuth: () => ({ user: { id: env.userId } }),
  apiClient: { get: env.fetch, post: env.fetch },
}))
vi.mock('../../../../../core/services/cache', () => ({
  weeklyHoroscopeCache: {
    read: () => env.cached,
    whenHydrated: () => new Promise<void>((resolve) => { env.hydrate = resolve }),
  },
}))
vi.mock('../../../../language', () => ({ useLanguage: () => ({ language: env.language }) }))
import { useCachedHoroscopeOpening, useCachedHoroscopeTitle } from './use-cached-horoscope-title'
import { horoscopeQueryKey } from '../../../lib/horoscope-query-key'
import { currentLocalWeek, localWeekKey } from '../../../lib/local-week'

const TITLE = 'A week of visibility and connection'
const reading = (weekStart: Date): Models.InsightItem =>
  ({ id: 'h', locale: 'en', title: TITLE, body: 'First paragraph.\n\nSecond one.', contextJson: { weekStart: weekStart.toISOString() } }) as Models.InsightItem
const thisWeek = () => currentLocalWeek(new Date()).weekStart
const lastWeek = () => { const date = new Date(thisWeek()); date.setDate(date.getDate() - 7); return date }

let seen: string | null = null
let tree: TestRenderer.ReactTestRenderer | null = null
const Probe = () => { seen = useCachedHoroscopeTitle(); return null }
const mount = async () => { await act(async () => { tree = TestRenderer.create(createElement(Probe)) }) }

beforeEach(() => { clearQueryStore(); env.cached = null; env.hydrate = null; env.userId = 'u1'; env.language = 'en'; seen = 'unset'; env.fetch.mockReset() })
afterEach(() => { act(() => tree?.unmount()); tree = null })

describe('[useCachedHoroscopeTitle]', () => {
  it('Given a current-week entry in the query store, should return its title without any request', async () => {
    setQueryData(horoscopeQueryKey('u1', 'en'), reading(thisWeek()))
    await mount()
    expect(seen).toBe(TITLE)
    expect(env.fetch).not.toHaveBeenCalled()
  })

  it('Given no entry or a last-week entry, should be cold', async () => {
    await mount()
    expect(seen).toBeNull()
    act(() => setQueryData(horoscopeQueryKey('u1', 'en'), reading(lastWeek())))
    expect(seen).toBeNull()
  })

  it('Given the entry is written after mount, should update without a remount', async () => {
    await mount()
    expect(seen).toBeNull()
    act(() => setQueryData(horoscopeQueryKey('u1', 'en'), reading(thisWeek())))
    expect(seen).toBe(TITLE)
  })

  it('Given the persisted cache hydrates after mount, should read it then', async () => {
    await mount()
    env.cached = reading(thisWeek())
    await act(async () => { env.hydrate?.() })
    expect(seen).toBe(TITLE)
  })

  it('Given a date-only week start, should map it to the same local week', async () => {
    setQueryData(horoscopeQueryKey('u1', 'en'), { ...reading(thisWeek()), contextJson: { weekStart: localWeekKey(thisWeek()) } })
    await mount()
    expect(seen).toBe(TITLE)
  })

  it('Given the in-memory mirror holds the Spanish reading after switching to English, should not show the Spanish title', async () => {
    env.language = 'en'
    env.cached = {
      id: 'h', locale: 'es', title: 'Una semana de visibilidad', body: 'x',
      contextJson: { weekStart: currentLocalWeek(new Date()).weekStart.toISOString() },
    } as unknown as Models.InsightItem
    let seen: string | null = 'unset'
    const Probe = () => { seen = useCachedHoroscopeTitle(); return null }
    await act(async () => { TestRenderer.create(createElement(Probe)) })
    expect(seen).toBeNull()
  })

  it('Given the query holds an authoritative null while the mirror still has a reading, should show nothing', async () => {
    env.language = 'en'
    env.cached = reading(thisWeek())
    setQueryData(horoscopeQueryKey('u1', 'en'), null)
    let seen: string | null = 'unset'
    const Probe = () => { seen = useCachedHoroscopeTitle(); return null }
    await act(async () => { TestRenderer.create(createElement(Probe)) })
    expect(seen).toBeNull()
  })
})

describe('[useCachedHoroscopeOpening]', () => {
  let opening: string | null = 'unset'
  const OpeningProbe = () => { opening = useCachedHoroscopeOpening(); return null }

  it('Given a current-week entry, should return only its first paragraph without any request', async () => {
    setQueryData(horoscopeQueryKey('u1', 'en'), reading(thisWeek()))
    await act(async () => { tree = TestRenderer.create(createElement(OpeningProbe)) })
    expect(opening).toBe('First paragraph.')
    expect(env.fetch).not.toHaveBeenCalled()
  })

  it('Given an empty body or a last-week entry, should be null', async () => {
    setQueryData(horoscopeQueryKey('u1', 'en'), { ...reading(thisWeek()), body: '  ' })
    await act(async () => { tree = TestRenderer.create(createElement(OpeningProbe)) })
    expect(opening).toBeNull()
    act(() => setQueryData(horoscopeQueryKey('u1', 'en'), reading(lastWeek())))
    expect(opening).toBeNull()
  })
})
