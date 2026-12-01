import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import type { Models } from '@tides/models'
import { useNewInsightTrigger } from './use-new-insight-trigger'
import { DEFAULT_NOTIFY_PREFS, type NotifyPrefs } from './notify-prefs.types'

const mocks = vi.hoisted(() => ({
  getNotifyPrefs: vi.fn<() => Promise<NotifyPrefs>>(),
  updateNotifyPrefs:
    vi.fn<(updater: (prev: NotifyPrefs) => NotifyPrefs) => Promise<NotifyPrefs>>(),
  presentNotificationNow: vi.fn(async () => true),
}))

vi.mock('./notify-prefs', () => ({
  getNotifyPrefs: mocks.getNotifyPrefs,
  updateNotifyPrefs: mocks.updateNotifyPrefs,
}))

vi.mock('./notify-presenter', () => ({
  presentNotificationNow: mocks.presentNotificationNow,
}))

const t = ((key: string) => key) as Parameters<typeof useNewInsightTrigger>[0]['t']

const insight = (id: string): Models.InsightItem =>
  ({ id }) as unknown as Models.InsightItem

const flush = async (turns = 5) => {
  for (let i = 0; i < turns; i += 1) {
    await act(async () => {
      await Promise.resolve()
    })
  }
}

const renderHook = (
  insights: ReadonlyArray<Models.InsightItem>,
  enabled = true,
  astrologyEnabled = true,
) => {
  act(() => {
    TestRenderer.create(
      createElement(() => {
        useNewInsightTrigger({ insights, enabled, astrologyEnabled, t })
        return null
      }),
    )
  })
}

describe('[useNewInsightTrigger] seeding at the seenInsightIds cap', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.updateNotifyPrefs.mockImplementation(async (updater) => {
      const prev = await mocks.getNotifyPrefs()
      return updater(prev)
    })
  })

  it('Given exactly 200 already-seen ids and a genuinely new insight at seed time, should still persist the trimmed set rather than silently no-op', async () => {
    const seen = Array.from({ length: 200 }, (_, i) => `old-${i}`)
    mocks.getNotifyPrefs.mockResolvedValue({ ...DEFAULT_NOTIFY_PREFS, seenInsightIds: seen })

    renderHook([insight('brand-new-id')])
    await flush()

    expect(mocks.updateNotifyPrefs).toHaveBeenCalledTimes(1)
    const result = await mocks.updateNotifyPrefs.mock.results[0]?.value
    expect(result.seenInsightIds).toHaveLength(200)
    expect(result.seenInsightIds).toContain('brand-new-id')
    expect(result.seenInsightIds).not.toContain('old-0')
  })

  it('Given exactly 200 already-seen ids and no new ids at seed time, should skip the write entirely', async () => {
    const seen = Array.from({ length: 200 }, (_, i) => `old-${i}`)
    mocks.getNotifyPrefs.mockResolvedValue({ ...DEFAULT_NOTIFY_PREFS, seenInsightIds: seen })

    renderHook([insight('old-199'), insight('old-198')])
    await flush()

    expect(mocks.updateNotifyPrefs).toHaveBeenCalledTimes(1)
    const result = await mocks.updateNotifyPrefs.mock.results[0]?.value
    expect(result.seenInsightIds).toEqual(seen)
  })

  it('Given under-cap already-seen ids and a genuinely new insight, should persist it (baseline, unaffected by the cap)', async () => {
    mocks.getNotifyPrefs.mockResolvedValue({
      ...DEFAULT_NOTIFY_PREFS,
      seenInsightIds: ['a', 'b'],
    })

    renderHook([insight('a'), insight('b'), insight('c')])
    await flush()

    const result = await mocks.updateNotifyPrefs.mock.results[0]?.value
    expect(result.seenInsightIds).toEqual(['a', 'b', 'c'])
  })
})

describe('[useNewInsightTrigger] fresh insight after seeding', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.updateNotifyPrefs.mockImplementation(async (updater) => {
      const prev = await mocks.getNotifyPrefs()
      return updater(prev)
    })
  })

  it('Given a new insight id arrives after the hook already seeded once, should present exactly one notification', async () => {
    mocks.getNotifyPrefs.mockResolvedValue({
      ...DEFAULT_NOTIFY_PREFS,
      seenInsightIds: ['a'],
    })

    const Probe = ({ items }: { items: ReadonlyArray<Models.InsightItem> }) => {
      useNewInsightTrigger({ insights: items, enabled: true, astrologyEnabled: true, t })
      return null
    }

    let root!: TestRenderer.ReactTestRenderer
    act(() => {
      root = TestRenderer.create(createElement(Probe, { items: [insight('a')] }))
    })
    await flush()

    act(() => {
      root.update(createElement(Probe, { items: [insight('a'), insight('b')] }))
    })
    await flush()

    expect(mocks.presentNotificationNow).toHaveBeenCalledTimes(1)
  })
})

describe('[useNewInsightTrigger] copy selection follows astrologyEnabled', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.updateNotifyPrefs.mockImplementation(async (updater) => {
      const prev = await mocks.getNotifyPrefs()
      return updater(prev)
    })
  })

  const ProbeWithLayer = ({
    items,
    astrologyEnabled,
  }: {
    items: ReadonlyArray<Models.InsightItem>
    astrologyEnabled: boolean
  }) => {
    useNewInsightTrigger({ insights: items, enabled: true, astrologyEnabled, t })
    return null
  }

  it('Given astrology is off, should fire the pattern-framed copy regardless of what triggered it', async () => {
    mocks.getNotifyPrefs.mockResolvedValue({ ...DEFAULT_NOTIFY_PREFS, seenInsightIds: ['a'] })

    let root!: TestRenderer.ReactTestRenderer
    act(() => {
      root = TestRenderer.create(
        createElement(ProbeWithLayer, { items: [insight('a')], astrologyEnabled: false }),
      )
    })
    await flush()

    act(() => {
      root.update(
        createElement(ProbeWithLayer, {
          items: [insight('a'), insight('b')],
          astrologyEnabled: false,
        }),
      )
    })
    await flush()

    expect(mocks.presentNotificationNow).toHaveBeenCalledWith(
      'newInsight',
      'notify.new-insight.layerOff.title',
      'notify.new-insight.layerOff.body',
    )
  })

  it('Given astrology is on, should fire the shipped sky-framed copy', async () => {
    mocks.getNotifyPrefs.mockResolvedValue({ ...DEFAULT_NOTIFY_PREFS, seenInsightIds: ['a'] })

    let root!: TestRenderer.ReactTestRenderer
    act(() => {
      root = TestRenderer.create(
        createElement(ProbeWithLayer, { items: [insight('a')], astrologyEnabled: true }),
      )
    })
    await flush()

    act(() => {
      root.update(
        createElement(ProbeWithLayer, {
          items: [insight('a'), insight('b')],
          astrologyEnabled: true,
        }),
      )
    })
    await flush()

    expect(mocks.presentNotificationNow).toHaveBeenCalledWith(
      'newInsight',
      'notify.new-insight.title',
      'notify.new-insight.body',
    )
  })
})

describe('[useNewInsightTrigger] the leaning never reaches the trigger', () => {
  const leaning = (id: string): Models.InsightItem =>
    ({ id, contextJson: { templateId: 'leaning-warmth' } }) as unknown as Models.InsightItem

  beforeEach(() => {
    vi.clearAllMocks()
    mocks.updateNotifyPrefs.mockImplementation(async (updater) => {
      const prev = await mocks.getNotifyPrefs()
      return updater(prev)
    })
  })

  const Probe = ({ items }: { items: ReadonlyArray<Models.InsightItem> }) => {
    useNewInsightTrigger({ insights: items, enabled: true, astrologyEnabled: true, t })
    return null
  }

  it('Given a leaning row arrives after seeding, should present nothing — it regenerates weekly and would eat half the cap forever', async () => {
    mocks.getNotifyPrefs.mockResolvedValue({ ...DEFAULT_NOTIFY_PREFS, seenInsightIds: ['a'] })

    let root!: TestRenderer.ReactTestRenderer
    act(() => {
      root = TestRenderer.create(createElement(Probe, { items: [insight('a')] }))
    })
    await flush()

    act(() => {
      root.update(createElement(Probe, { items: [insight('a'), leaning('leaning-1')] }))
    })
    await flush()

    expect(mocks.presentNotificationNow).not.toHaveBeenCalled()
  })

  it('Given a leaning row at seed time, should never be marked seen — a row that is never seen can never become fresh', async () => {
    mocks.getNotifyPrefs.mockResolvedValue({ ...DEFAULT_NOTIFY_PREFS, seenInsightIds: [] })

    renderHook([insight('a'), leaning('leaning-1')])
    await flush()

    const result = await mocks.updateNotifyPrefs.mock.results[0]?.value
    expect(result.seenInsightIds).toEqual(['a'])
  })

  it('Given a real insight arrives beside a leaning row, should still fire for the real one', async () => {
    mocks.getNotifyPrefs.mockResolvedValue({ ...DEFAULT_NOTIFY_PREFS, seenInsightIds: ['a'] })

    let root!: TestRenderer.ReactTestRenderer
    act(() => {
      root = TestRenderer.create(createElement(Probe, { items: [insight('a')] }))
    })
    await flush()

    act(() => {
      root.update(
        createElement(Probe, { items: [insight('a'), insight('b'), leaning('leaning-1')] }),
      )
    })
    await flush()

    expect(mocks.presentNotificationNow).toHaveBeenCalledTimes(1)
  })
})
