import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type EssayTag, type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  essays: [] as unknown[],
  states: [] as unknown[],
  statesResolved: true,
  entries: [] as unknown[],
  hasField: true,
  fieldFailed: false,
  latitude: null as number | null,
  liveLatitude: null as number | null,
}))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))
vi.mock('../../../../core/services/auth', () => ({
  useAuth: () => ({ user: { id: 'u1', locationLat: mocks.latitude } }),
}))
vi.mock('../../lib/anchor-session', () => ({
  readAnchorSession: () => ({
    read:
      mocks.liveLatitude === null ? null : { status: 'live', latitude: mocks.liveLatitude },
  }),
}))
vi.mock('./use-essays', () => ({
  useEssays: () => ({ essays: mocks.essays, isResolved: true }),
}))
vi.mock('./use-essay-states', () => ({
  useEssayStates: () => ({ states: mocks.states, isResolved: mocks.statesResolved }),
}))
vi.mock('./use-affect-field', () => ({
  useAffectField: () => ({
    entries: mocks.entries,
    hasField: mocks.hasField,
    hasError: mocks.fieldFailed,
  }),
}))

import { useEssayCards } from './use-essay-cards'

const essay = (id: string, ...tags: EssayTag[]): Models.Essay => ({
  id,
  tags,
  title: id,
  body: `${id}.`,
})

const entriesLedBy = (moodSlot: number): unknown[] =>
  Array.from({ length: 8 }, (_, index) => ({
    id: `e${index}`,
    capturedAt: new Date(2026, 8, 1 + index, 9).toISOString(),
    intensity: 3,
    moodSlot: index < 6 ? moodSlot : (moodSlot + 1) % 5,
  }))

const harness = (safetyActive = false) => {
  let view: ReturnType<typeof useEssayCards> | null = null
  const Probe = () => {
    view = useEssayCards(safetyActive)
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return view!
}

describe('[useEssayCards]', () => {
  beforeEach(() => {
    mocks.essays = [
      essay('general-one', 'general'),
      essay('sad-one', 'mood:sad'),
      essay('shortening-one', 'light:shortening'),
    ]
    mocks.states = []
    mocks.statesResolved = true
    mocks.entries = []
    mocks.hasField = true
    mocks.fieldFailed = false
    mocks.latitude = null
    mocks.liveLatitude = null
  })

  it('Given a reader with too few check-ins, should plate a general essay', () => {
    const cards = harness()

    expect(cards.isReady).toBe(true)
    expect(cards.plate?.id).toBe('general-one')
  })

  it('Given a clear leader in the check-ins, should plate the essay for that mood', () => {
    mocks.entries = entriesLedBy(4)

    expect(harness().plate?.id).toBe('sad-one')
  })

  it('Given the server has not told us what was declined, should show nothing rather than guess', () => {
    mocks.statesResolved = false

    expect(harness()).toMatchObject({ isReady: false, plate: null, kept: [] })
  })

  it('Given the check-ins are still arriving, should wait so the plate does not change under the reader', () => {
    mocks.hasField = false

    expect(harness().isReady).toBe(false)
  })

  it('Given a saved essay while the affect field is loading, should show the saved card without waiting', () => {
    mocks.hasField = false
    mocks.states = [{
      essayId: 'general-one',
      pinnedAt: '2026-10-14T10:00:00.000Z',
      dismissedAt: null,
      releasedAt: null,
    }]

    const cards = harness()

    expect(cards.isReady).toBe(true)
    expect(cards.plate).toBeNull()
    expect(cards.kept.map((entry) => entry.id)).toEqual(['general-one'])
  })

  it('Given the check-ins could not be fetched, should stop waiting and offer a general essay', () => {
    mocks.hasField = false
    mocks.fieldFailed = true

    const cards = harness()

    expect(cards.isReady).toBe(true)
    expect(cards.plate?.id).toBe('general-one')
  })

  it('Given no essay is served, should not be ready', () => {
    mocks.essays = []

    expect(harness().isReady).toBe(false)
  })

  it('Given a safety flag, should withhold the plate yet keep what the reader kept', () => {
    mocks.states = [{
        essayId: 'sad-one',
        pinnedAt: '2026-09-01T10:00:00.000Z',
        dismissedAt: null,
        releasedAt: null,
      }]

    const cards = harness(true)

    expect(cards.plate).toBeNull()
    expect(cards.kept.map((entry) => entry.id)).toEqual(['sad-one'])
  })

  it('Given a leader with no essay of its own and a shortening season, should plate the light essay', () => {
    mocks.entries = entriesLedBy(0)
    mocks.latitude = 41.4
    const autumn = new Date(2026, 9, 7, 12)
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(autumn)

    try {
      expect(harness().plate?.id).toBe('shortening-one')
    } finally {
      vi.useRealTimers()
    }
  })

  it('Given a live fix, should prefer its latitude to the profile’s', () => {
    mocks.entries = entriesLedBy(0)
    mocks.latitude = -41.4
    mocks.liveLatitude = 41.4
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 9, 7, 12))

    try {
      expect(harness().plate?.id).toBe('shortening-one')
    } finally {
      vi.useRealTimers()
    }
  })

  it('Given an essay released this week, should not plate it this week', () => {
    mocks.entries = entriesLedBy(4)
    mocks.states = [
      { essayId: 'sad-one', pinnedAt: null, dismissedAt: null, releasedAt: new Date().toISOString() },
    ]

    expect(harness().plate?.id).not.toBe('sad-one')
  })
})
