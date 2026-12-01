import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  invalidateQueries: vi.fn<(prefix: readonly string[]) => void>(),
  clearWidgetPayload: vi.fn(async () => {}),
  activeInsightsClear: vi.fn(),
  weeklyHoroscopeClear: vi.fn(),
  dailyBeatsClear: vi.fn(),
  skyEchoClear: vi.fn(),
}))

vi.mock('@tides/react-kit', () => ({ invalidateQueries: mocks.invalidateQueries }))
vi.mock('../../widget', () => ({ clearWidgetPayload: mocks.clearWidgetPayload }))
vi.mock('../../../core/services/cache', () => ({
  activeInsightsCache: { clear: mocks.activeInsightsClear },
  weeklyHoroscopeCache: { clear: mocks.weeklyHoroscopeClear },
  dailyBeatsCache: { clear: mocks.dailyBeatsClear },
  skyEchoCache: { clear: mocks.skyEchoClear },
}))

import { clearAstrologyLayerResidue, resetAstrologyLayerData } from './reset-astrology-layer-data'

const invalidatedPrefixes = (): string[][] =>
  mocks.invalidateQueries.mock.calls.map(([prefix]) => [...prefix])

beforeEach(() => {
  vi.clearAllMocks()
})

describe('[resetAstrologyLayerData]', () => {
  it('Given it runs, should clear every persisted astrology cache and the widget payload', () => {
    resetAstrologyLayerData()

    expect(mocks.activeInsightsClear).toHaveBeenCalledOnce()
    expect(mocks.weeklyHoroscopeClear).toHaveBeenCalledOnce()
    expect(mocks.dailyBeatsClear).toHaveBeenCalledOnce()
    expect(mocks.skyEchoClear).toHaveBeenCalledOnce()
    expect(mocks.clearWidgetPayload).toHaveBeenCalledOnce()
  })

  it('Given it runs, should invalidate the in-memory entry behind every astrology-gated surface', () => {
    resetAstrologyLayerData()

    expect(invalidatedPrefixes()).toEqual([
      ['insights', 'active'],
      ['insight', 'current', 'horoscope'],
      ['glimpse', 'horoscope'],
    ])
  })

  it('Given it runs, should leave the daily and weekly insight entries alone', () => {
    resetAstrologyLayerData()

    const prefixes = invalidatedPrefixes()
    expect(prefixes).not.toContainEqual(['insight', 'current'])
    expect(prefixes).not.toContainEqual(['insight', 'current', 'weekly'])
    expect(prefixes).not.toContainEqual(['mood-entries'])
  })
})

describe('[clearAstrologyLayerResidue]', () => {
  it('Given the layer is off, should clear the cache that holds nothing but layer output', () => {
    clearAstrologyLayerResidue(false)

    expect(mocks.weeklyHoroscopeClear).toHaveBeenCalledOnce()
  })

  it('Given the layer is on, should clear nothing', () => {
    clearAstrologyLayerResidue(true)

    expect(mocks.weeklyHoroscopeClear).not.toHaveBeenCalled()
  })

  it('Given the layer is off, should leave the caches that keep writing sign-free alone', () => {
    clearAstrologyLayerResidue(false)

    expect(mocks.activeInsightsClear).not.toHaveBeenCalled()
    expect(mocks.skyEchoClear).not.toHaveBeenCalled()
    expect(mocks.dailyBeatsClear).not.toHaveBeenCalled()
    expect(mocks.clearWidgetPayload).not.toHaveBeenCalled()
  })
})
