import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import type { Models } from '@tides/models'
import { resetSessionGlimpse, useGlimpse } from './use-glimpse'

const mocks = vi.hoisted(() => ({
  queryData: undefined as Models.GlimpseResult | undefined,
  recordShown: vi.fn(() => Promise.resolve()),
}))

vi.mock('@tides/react-kit', () => ({
  useQuery: () => ({
    data: mocks.queryData,
    isLoading: false,
    isError: false,
    isSuccess: mocks.queryData !== undefined,
    refetch: vi.fn(),
  }),
}))

vi.mock('../lib/glimpse-api', () => ({
  fetchGlimpse: vi.fn(() => Promise.resolve(mocks.queryData)),
  recordGlimpseShown: mocks.recordShown,
}))

vi.mock('../../../language/language-context', () => ({
  useLanguageContext: () => ({ language: 'en' }),
}))

type Api = ReturnType<typeof useGlimpse>

const NOTE_SETTLE_MS = 2600

const eligibleResult: Models.GlimpseResult = {
  surface: 'horoscope',
  eligible: true,
  items: [
    {
      id: 'glimpse-1',
      userId: 'u1',
      moodEntryId: null,
      cadence: 'daily',
      source: 'canned',
      locale: 'en',
      title: '',
      body: 'A natal-deep reading.',
      contextJson: {
        templateId: 'transit-aspect-mars-moon-conjunction',
        eventKey: 'transit-aspect-mars-moon-conjunction',
        phase: 'applying',
        natalTarget: { kind: 'planet', key: 'moon' },
      },
      createdAt: '2026-07-05T00:00:00.000Z',
    },
  ],
}

const renderGlimpse = (enabled: boolean) => {
  const captured: { current: Api | null } = { current: null }
  const Probe = () => {
    captured.current = useGlimpse('horoscope', enabled)
    return null
  }
  let renderer: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    renderer = TestRenderer.create(createElement(Probe))
  })
  const get = (): Api => {
    if (!captured.current) throw new Error('hook did not run')
    return captured.current
  }
  const rerender = (): void => {
    act(() => {
      renderer?.update(createElement(Probe))
    })
  }
  return { get, rerender }
}

describe('[useGlimpse]', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    resetSessionGlimpse()
    mocks.queryData = undefined
    mocks.recordShown.mockReset().mockResolvedValue(undefined)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given disabled (premium user), should never be active', () => {
    mocks.queryData = eligibleResult
    const { get } = renderGlimpse(false)
    expect(get().active).toBe(false)
    expect(get().items).toHaveLength(0)
  })

  it('Given the server returns ineligible (flag off / cooldown / no notable moment), should be pure silent lock', () => {
    mocks.queryData = { surface: 'horoscope', eligible: false, items: [] }
    const { get } = renderGlimpse(true)
    expect(get().active).toBe(false)
  })

  it('Given an eligible result, should be active with the full content and no note until consumed', () => {
    mocks.queryData = eligibleResult
    const { get } = renderGlimpse(true)
    expect(get().active).toBe(true)
    expect(get().items).toHaveLength(1)
    expect(get().noteVisible).toBe(false)
  })

  it('Given the glimpse renders, markShown should record it once with the (eventKey, templateId, phase) tuples', () => {
    mocks.queryData = eligibleResult
    const { get } = renderGlimpse(true)

    act(() => {
      get().markShown()
      get().markShown()
    })

    expect(mocks.recordShown).toHaveBeenCalledTimes(1)
    expect(mocks.recordShown).toHaveBeenCalledWith('horoscope', [
      {
        eventKey: 'transit-aspect-mars-moon-conjunction',
        templateId: 'transit-aspect-mars-moon-conjunction',
        phase: 'applying',
      },
    ])
  })

  it('REGRESSION: re-renders after markShown on the same mount must keep the reveal, and the note must become visible after the settle delay', () => {
    mocks.queryData = eligibleResult
    const { get, rerender } = renderGlimpse(true)
    expect(get().active).toBe(true)

    act(() => {
      get().markShown()
    })
    rerender()
    expect(get().active).toBe(true)
    expect(get().items).toHaveLength(1)

    act(() => {
      get().setContentEndInView(true)
    })
    rerender()
    expect(get().active).toBe(true)

    act(() => {
      vi.advanceTimersByTime(NOTE_SETTLE_MS)
    })
    expect(get().active).toBe(true)
    expect(get().items).toHaveLength(1)
    expect(get().noteVisible).toBe(true)
  })

  it('Given the end of content never settles into view, the note should never appear on its own', () => {
    mocks.queryData = eligibleResult
    const { get } = renderGlimpse(true)

    act(() => {
      get().markShown()
      vi.advanceTimersByTime(NOTE_SETTLE_MS * 4)
    })

    expect(get().noteVisible).toBe(false)
    expect(get().active).toBe(true)
  })

  it('Given the content grows while the settle timer is pending (card expand), should cancel and re-arm when the end is in view again', () => {
    mocks.queryData = eligibleResult
    const { get } = renderGlimpse(true)

    act(() => {
      get().markShown()
      get().setContentEndInView(true)
      vi.advanceTimersByTime(1000)
      get().setContentEndInView(false)
      vi.advanceTimersByTime(NOTE_SETTLE_MS * 2)
    })
    expect(get().noteVisible).toBe(false)

    act(() => {
      get().setContentEndInView(true)
      vi.advanceTimersByTime(NOTE_SETTLE_MS)
    })
    expect(get().noteVisible).toBe(true)
  })

  it('Given the note is visible, it should latch for the session — later out-of-view signals never retract it', () => {
    mocks.queryData = eligibleResult
    const { get, rerender } = renderGlimpse(true)

    act(() => {
      get().markShown()
      get().setContentEndInView(true)
      vi.advanceTimersByTime(NOTE_SETTLE_MS)
    })
    expect(get().noteVisible).toBe(true)

    act(() => {
      get().setContentEndInView(false)
    })
    rerender()
    expect(get().noteVisible).toBe(true)
    expect(get().active).toBe(true)
  })

  it('Given a glimpse was already shown this session, should not offer a second one on any surface', () => {
    mocks.queryData = eligibleResult
    const first = renderGlimpse(true)
    act(() => {
      first.get().markShown()
    })

    const second = renderGlimpse(true)
    expect(second.get().active).toBe(false)
  })

  it('Given resetSessionGlimpse runs (e.g. on sign-out), a different account in the same process should be eligible again', () => {
    mocks.queryData = eligibleResult
    const first = renderGlimpse(true)
    act(() => {
      first.get().markShown()
    })

    resetSessionGlimpse()

    const second = renderGlimpse(true)
    expect(second.get().active).toBe(true)
  })
})

describe('[useGlimpse] astrology-layer invalidation', () => {
  it('Given the query entry is invalidated under a revealed glimpse, should stop rendering it without waiting for a remount', () => {
    mocks.queryData = eligibleResult
    const glimpse = renderGlimpse(true)
    expect(glimpse.get().active).toBe(true)

    mocks.queryData = undefined
    glimpse.rerender()

    expect(glimpse.get().active).toBe(false)
    expect(glimpse.get().items).toEqual([])
  })
})
