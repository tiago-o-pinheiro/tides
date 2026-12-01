import { describe, expect, it, vi, beforeEach } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'
import { clearQueryStore, seedQueryData, setQueryData } from '@tides/react-kit'

const getMock = vi.fn()
const writeMock = vi.fn()
const platform = vi.hoisted(() => ({ carriesAstrology: true }))

vi.stubGlobal('__DEV__', false)

vi.mock('react-native', () => ({
  AppState: { addEventListener: () => ({ remove: () => {} }) },
}))

vi.mock('@tides/ui/hooks/use-platform-feature', () => ({
  usePlatformFeature: () => platform.carriesAstrology,
}))

vi.mock('../../../core/services/auth', () => ({
  apiClient: { get: (...args: unknown[]) => getMock(...args) },
  useAuth: () => ({ user: { id: 'u1' } }),
}))

vi.mock('../../../core/services/cache', () => ({
  activeInsightsCache: { write: (...args: unknown[]) => writeMock(...args) },
}))

vi.mock('../../language/language-context', () => ({
  useLanguageContext: () => ({ language: 'en' }),
}))

import { useActiveInsights } from './use-active-insights'

const QUERY_KEY = ['insights', 'active', 'u1', 'en']

const insight = (id: string): Models.InsightItem =>
  ({ id, title: id, body: id }) as unknown as Models.InsightItem

let observed: ReturnType<typeof useActiveInsights> | null = null

const Probe = ({ enabled }: { enabled: boolean }) => {
  observed = useActiveInsights(enabled)
  return null
}

const render = async (enabled = true): Promise<void> => {
  await act(async () => {
    TestRenderer.create(createElement(Probe, { enabled }))
    await Promise.resolve()
  })
}

describe('[useActiveInsights] the bare array every shipped client reads', () => {
  beforeEach(() => {
    clearQueryStore()
    getMock.mockReset()
    writeMock.mockReset()
    platform.carriesAstrology = true
    observed = null
  })

  it('Given the request, should not ask for the room sky envelope', async () => {
    getMock.mockResolvedValue([])

    await render()

    const params = getMock.mock.calls[0]?.[1]?.params
    expect(params).toEqual(expect.objectContaining({ withPatternCards: true }))
    expect(params).not.toHaveProperty('withRoomSky')
  })

  it('Given an envelope from a server that still sends the room, should unwrap its items and ignore the room', async () => {
    getMock.mockResolvedValue({ items: [insight('a')], roomSky: { condition: 'clear' } })

    await render()

    expect(observed?.insights.map((row) => row.id)).toEqual(['a'])
    expect(observed).not.toHaveProperty('roomSky')
    expect(observed).not.toHaveProperty('moonRecurrence')
  })

  it('Given the envelope, should persist the items and leaning with the legacy room fields empty', async () => {
    getMock.mockResolvedValue({ items: [insight('a')], roomSky: { condition: 'clear' }, moonRecurrence: null, leaning: null })

    await render()

    expect(writeMock).toHaveBeenCalledWith({
      items: [insight('a')],
      roomSky: null,
      moonRecurrence: null,
      leaning: null,
    })
  })

  it('Given an older server answering the bare array, should read it as before with no room', async () => {
    getMock.mockResolvedValue([insight('a'), insight('b')])

    await render()

    expect(observed?.insights.map((row) => row.id)).toEqual(['a', 'b'])
  })

  it('Given an envelope with the room omitted, should read absence rather than an error', async () => {
    getMock.mockResolvedValue({ items: [insight('a')] })

    await render()

    expect(observed?.isError).toBe(false)
  })

  it('Given the store already holds insights and the hook is disabled, should not write them to the cache', async () => {
    setQueryData(QUERY_KEY, [insight('cached')])

    await render(false)

    expect(getMock).not.toHaveBeenCalled()
    expect(writeMock).not.toHaveBeenCalled()
  })

  it('Given a boot seeded from the persisted array, should carry no room until the network answers', async () => {
    setQueryData(QUERY_KEY, [insight('cached')])
    getMock.mockImplementation(() => new Promise(() => {}))

    await render()

    expect(observed?.insights.map((row) => row.id)).toEqual(['cached'])
  })

  it('Given a persisted-cache seed lands while the boot fetch is still in flight, should not discard the fresh answer that resolves after it', async () => {
    let resolveFetch: (value: unknown) => void = () => {}
    getMock.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveFetch = resolve
        }),
    )

    await render()
    expect(observed?.isLoading).toBe(true)

    await act(async () => {
      seedQueryData(QUERY_KEY, {
        items: [insight('cached')],
        roomSky: null,
        moonRecurrence: null,
        leaning: null,
      })
      await Promise.resolve()
    })

    expect(observed?.insights.map((row) => row.id)).toEqual(['cached'])

    await act(async () => {
      resolveFetch({ items: [insight('fresh')], moonRecurrence: null, leaning: null })
      await Promise.resolve()
      await Promise.resolve()
    })

    expect(observed?.insights.map((row) => row.id)).toEqual(['fresh'])
  })
})

const insightWithTemplate = (id: string, templateId: string): Models.InsightItem =>
  ({ id, title: id, body: id, contextJson: { templateId } }) as unknown as Models.InsightItem

describe('[useActiveInsights] astrology items follow the platform', () => {
  beforeEach(() => {
    clearQueryStore()
    getMock.mockReset()
    writeMock.mockReset()
    platform.carriesAstrology = true
    observed = null
  })

  const mixedPayload = {
    items: [
      insightWithTemplate('sign', 'current-moon-mood-aries'),
      insightWithTemplate('transit', 'transit-aspect-mars-sun-square'),
      insightWithTemplate('warmth', 'pattern-warmth'),
      insightWithTemplate('phase', 'pattern-moon-phase'),
      insightWithTemplate('natal-moon', 'pattern-natal-moon'),
      insight('plain'),
    ],
  }

  it('Given a platform that carries astrology, should return every item untouched', async () => {
    getMock.mockResolvedValue(mixedPayload)

    await render()

    expect(observed?.insights.map((row) => row.id)).toEqual([
      'sign',
      'transit',
      'warmth',
      'phase',
      'natal-moon',
      'plain',
    ])
  })

  it('Given a platform without astrology, should drop astrology items and keep sky-only ones', async () => {
    platform.carriesAstrology = false
    getMock.mockResolvedValue(mixedPayload)

    await render()

    expect(observed?.insights.map((row) => row.id)).toEqual(['warmth', 'phase', 'plain'])
  })
})
