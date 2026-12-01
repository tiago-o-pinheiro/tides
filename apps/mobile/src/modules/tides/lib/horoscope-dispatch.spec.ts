import { describe, expect, it, vi } from 'vitest'
import { Models } from '@tides/models'
import type { WeeklyHoroscopeDigest } from '@tides/insights'
import { dispatchHoroscopeIfNeeded } from './horoscope-dispatch'

const digest: WeeklyHoroscopeDigest = {
  tier: 'minimal',
  weekStart: '2026-07-06T00:00:00.000Z',
  weekEnd: '2026-07-13T00:00:00.000Z',
  sunSeason: { sign: 'Cancer' },
  transits: [],
  lunation: null,
  mercuryStation: null,
  cuspUncertainBodies: [],
}

const row: Models.InsightItem = {
  id: 'h1',
  userId: 'u1',
  moodEntryId: null,
  cadence: 'horoscope',
  source: 'ai',
  locale: 'en',
  title: 'A softer week',
  body: 'The days lean toward tenderness.',
  contextJson: { templateId: 'weekly-horoscope' },
  createdAt: '2026-07-06T00:00:00.000Z',
}

const makeDeps = (existing: Models.InsightItem | null) => {
  const posted = new Set<string>()
  const buildDigest = vi.fn(() => digest)
  const postDigest = vi.fn(async () => row)
  return {
    posted,
    buildDigest,
    postDigest,
    deps: {
      existing,
      weekKey: '2026-07-06',
      hasPostedWeek: (key: string) => posted.has(key),
      markPostedWeek: (key: string) => {
        posted.add(key)
      },
      unmarkPostedWeek: (key: string) => {
        posted.delete(key)
      },
      buildDigest,
      postDigest,
    },
  }
}

describe('[dispatchHoroscopeIfNeeded]', () => {
  it('Given a fetch hit (existing row), should not compute or post', async () => {
    const { deps, buildDigest, postDigest } = makeDeps(row)
    const result = await dispatchHoroscopeIfNeeded(deps)
    expect(result).toBeNull()
    expect(buildDigest).not.toHaveBeenCalled()
    expect(postDigest).not.toHaveBeenCalled()
  })

  it('Given a fetch miss, should compute and post exactly once and return the row', async () => {
    const { deps, buildDigest, postDigest, posted } = makeDeps(null)
    const result = await dispatchHoroscopeIfNeeded(deps)
    expect(result).toEqual(row)
    expect(buildDigest).toHaveBeenCalledTimes(1)
    expect(postDigest).toHaveBeenCalledTimes(1)
    expect(posted.has('2026-07-06')).toBe(true)
  })

  it('Given the week is already marked posted, should skip without posting again', async () => {
    const { deps, buildDigest, postDigest, posted } = makeDeps(null)
    posted.add('2026-07-06')
    const result = await dispatchHoroscopeIfNeeded(deps)
    expect(result).toBeNull()
    expect(buildDigest).not.toHaveBeenCalled()
    expect(postDigest).not.toHaveBeenCalled()
  })

  it('Given the post throws, should un-mark the week so a later attempt can retry', async () => {
    const { deps, posted } = makeDeps(null)
    deps.postDigest = vi.fn(async () => {
      throw new Error('network')
    })
    const result = await dispatchHoroscopeIfNeeded(deps)
    expect(result).toBeNull()
    expect(posted.has('2026-07-06')).toBe(false)
  })
})
