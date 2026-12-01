import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  patchMeOptimistic: vi.fn(() => Promise.resolve({ status: 'ok' as const })),
  hazeShow: vi.fn(),
  selected: null as { city: string; country: string; lat: number; lng: number } | null,
}))

vi.mock('../../../../../../core/services/outbox', () => ({
  patchMeOptimistic: mocks.patchMeOptimistic,
}))

vi.mock('../../../../../../core/services/auth', () => ({
  authStore: { getState: () => ({ user: null }) },
}))

vi.mock('../../../../../language', () => ({}))

vi.mock('../../../../shared/hooks/use-birth-place-picker', () => ({
  useBirthPlacePicker: () => ({
    phase: mocks.selected ? 'selected' : 'default',
    selected: mocks.selected,
    query: '',
    results: [],
    denied: false,
    useDeviceLocation: () => Promise.resolve(),
    expandSearch: () => {},
    setQuery: () => {},
    pickResult: () => {},
    reset: () => {},
    commit: () => {},
    commitNull: () => {},
  }),
}))

import { usePlaceCommit } from './use-place-commit'

const t = ((id: string) => id) as unknown as Parameters<typeof usePlaceCommit>[0]['t']
const haze = { show: mocks.hazeShow } as unknown as Parameters<typeof usePlaceCommit>[0]['haze']

const buildRowSaveState = () => ({
  isSaving: () => false,
  track: (_key: string, task: () => Promise<unknown>) => {
    void task()
  },
  pulse: () => {},
  failure: { get: vi.fn(() => null), set: vi.fn(), clear: vi.fn() },
})

describe('[usePlaceCommit]', () => {
  it('Given the seed is selected again on mount, should not save', () => {
    mocks.selected = { city: 'Barcelona', country: 'Spain', lat: 41.38, lng: 2.17 }
    const seed = { city: 'Barcelona', country: 'Spain', lat: 41.38, lng: 2.17 }
    const rowSaveState = buildRowSaveState()
    const onBack = vi.fn()

    const Probe = () => {
      usePlaceCommit({ kind: 'live', seed, language: 'en', rowSaveState, t, haze, onBack })
      return null
    }
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(createElement(Probe))
    })

    expect(mocks.patchMeOptimistic).not.toHaveBeenCalled()
    renderer!.unmount()
  })

  it('Given a newly picked place, should save the location and go back', async () => {
    mocks.selected = null
    mocks.patchMeOptimistic.mockClear()
    const rowSaveState = buildRowSaveState()
    const onBack = vi.fn()

    const Probe = () => {
      usePlaceCommit({ kind: 'live', seed: null, language: 'en', rowSaveState, t, haze, onBack })
      return null
    }
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(createElement(Probe))
    })

    mocks.selected = { city: 'Rio de Janeiro', country: 'Brazil', lat: -22.9, lng: -43.2 }
    await act(async () => {
      renderer!.update(createElement(Probe))
      await Promise.resolve()
    })

    expect(mocks.patchMeOptimistic).toHaveBeenCalledWith({
      locationLabel: 'Rio de Janeiro, Brazil',
      locationLat: -22.9,
      locationLng: -43.2,
    })
    expect(onBack).toHaveBeenCalledTimes(1)
    renderer!.unmount()
  })

  it('Given a birth place pick, should save birthPlace fields', async () => {
    mocks.selected = null
    mocks.patchMeOptimistic.mockClear()
    const rowSaveState = buildRowSaveState()
    const onBack = vi.fn()

    const Probe = () => {
      usePlaceCommit({ kind: 'birth', seed: null, language: 'en', rowSaveState, t, haze, onBack })
      return null
    }
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(createElement(Probe))
    })

    mocks.selected = { city: 'Lisbon', country: 'Portugal', lat: 38.7, lng: -9.1 }
    await act(async () => {
      renderer!.update(createElement(Probe))
      await Promise.resolve()
    })

    expect(mocks.patchMeOptimistic).toHaveBeenCalledWith({
      birthPlace: 'Lisbon, Portugal',
      birthPlaceLat: 38.7,
      birthPlaceLng: -9.1,
    })
    renderer!.unmount()
  })
})

describe('[J.5/J.6] pending birthplace', () => {
  it.each(['ok', 'queued', 'failed'] as const)('persists coordinates with intent false and never confirms intermediate %s', async (status) => {
    mocks.patchMeOptimistic.mockClear(); mocks.hazeShow.mockClear()
    mocks.selected = { city: 'Girona', country: 'Spain', lat: 41.98, lng: 2.82 }
    const saved = { birthDate: '1990-01-01', birthTime: '12:00', birthPlace: 'Girona, Spain', birthPlaceLat: 41.98, birthPlaceLng: 2.82, astrologyEnabled: false }
    mocks.patchMeOptimistic.mockResolvedValueOnce({ status, user: saved } as never)
    const onSaved = vi.fn(async () => {})
    const onBack = vi.fn()
    const rowSaveState = buildRowSaveState()
    const Probe = () => {
      usePlaceCommit({ kind: 'birth', seed: null, language: 'en', rowSaveState, t, haze, onBack, onSaved })
      return null
    }
    let tree!: TestRenderer.ReactTestRenderer
    await act(async () => { tree = TestRenderer.create(createElement(Probe)) })
    expect(mocks.patchMeOptimistic).toHaveBeenCalledWith({ astrologyEnabled: false, birthPlace: 'Girona, Spain', birthPlaceLat: 41.98, birthPlaceLng: 2.82 })
    expect(mocks.hazeShow).not.toHaveBeenCalled()
    if (status === 'ok') expect(onSaved).toHaveBeenCalledWith(saved)
    else expect(onSaved).not.toHaveBeenCalled()
    act(() => tree.unmount())
  })
})

describe('[J.5] aborting a pending birthplace save', () => {
  it.each(['ok', 'failed'] as const)('does not continue setup or navigate after a dismissed %s response', async (status) => {
    let finish!: (result: { status: 'ok' | 'failed'; user?: unknown }) => void
    mocks.patchMeOptimistic.mockImplementationOnce(() => new Promise((resolve) => { finish = resolve as typeof finish }))
    mocks.hazeShow.mockClear()
    mocks.selected = { city: 'Girona', country: 'Spain', lat: 41.98, lng: 2.82 }
    const onSaved = vi.fn(async () => {})
    const onBack = vi.fn()
    const rowSaveState = buildRowSaveState()
    const Probe = () => {
      usePlaceCommit({ kind: 'birth', seed: null, language: 'en', rowSaveState, t, haze, onBack, onSaved })
      return null
    }
    let tree!: TestRenderer.ReactTestRenderer
    act(() => { tree = TestRenderer.create(createElement(Probe)) })
    act(() => tree.unmount())
    await act(async () => { finish({ status }); await Promise.resolve() })
    expect(onSaved).not.toHaveBeenCalled()
    expect(onBack).not.toHaveBeenCalled()
    expect(mocks.hazeShow).not.toHaveBeenCalled()
    expect(rowSaveState.failure.set).not.toHaveBeenCalled()
  })
})
