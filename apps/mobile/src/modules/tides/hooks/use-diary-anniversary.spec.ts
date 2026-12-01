import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import type { Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  user: { id: 'u1', resurfacingEnabled: true } as Record<string, unknown>,
  candidates: [] as Models.MoodEntry[],
  candidateArgs: null as unknown,
}))

vi.mock('../../../core/services/auth', () => ({ useAuth: () => ({ user: mocks.user }) }))
vi.mock('./use-anniversary-candidates', () => ({
  useAnniversaryCandidates: (args: unknown) => {
    mocks.candidateArgs = args
    return mocks.candidates
  },
}))
vi.mock('./diary-day-view', () => ({
  toDiaryDay: (entry: Models.MoodEntry) => ({ id: entry.id }),
}))
vi.mock('./journey-date', () => ({ weekdayShortKey: () => 'journey.date.weekday.short.0' }))
vi.mock('./journey-entry-view', () => ({ localDayKey: () => 'key' }))

import type { DiaryViewDeps } from './diary-day-view'
import { useDiaryAnniversary } from './use-diary-anniversary'

const now = new Date(2026, 9, 15, 12)
const deps = { t: (key: string) => key, now } as unknown as DiaryViewDeps

const weekAgo = (overrides: Partial<Models.MoodEntry> = {}): Models.MoodEntry => ({
  id: 'old', userId: 'u1', intensity: 2, moodSlot: 2, descriptor: 'Even', reflection: 'words',
  capturedAt: new Date(2026, 9, 8, 9).toISOString(), createdAt: '', updatedAt: '', ...overrides,
})

const mount = (entries: Models.MoodEntry[], viewDeps: DiaryViewDeps = deps) => {
  let result: unknown
  const Probe = () => {
    result = useDiaryAnniversary(entries, viewDeps)
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return result as { period: string; eyebrow: string; day: { id: string } } | null
}

describe('[useDiaryAnniversary]', () => {
  beforeEach(() => {
    mocks.user = { id: 'u1', resurfacingEnabled: true }
    mocks.candidates = []
  })

  it('Given an entry from a week ago, should surface the one anniversary with its own eyebrow', () => {
    const anniversary = mount([weekAgo()])

    expect(anniversary).toMatchObject({ period: 'week', eyebrow: 'journey.back.eyebrow.week', day: { id: 'old' } })
  })

  it('Given the matching entry only among fetched candidates beyond the loaded archive, should still find it', () => {
    mocks.candidates = [weekAgo()]

    expect(mount([])).not.toBeNull()
  })

  it('Given resurfacing switched off, should show nothing and fetch no candidates', () => {
    mocks.user = { id: 'u1', resurfacingEnabled: false }

    expect(mount([weekAgo()])).toBeNull()
    expect(mocks.candidateArgs).toMatchObject({ userId: null })
  })

  it('Given a safety-flagged match, should never resurface it', () => {
    expect(mount([weekAgo({ safetyFlag: true })])).toBeNull()
  })

  it('Given a matched entry whose civil day differs from capturedAt here, should name the civil day in the eyebrow', () => {
    const recorded: Record<string, string>[] = []
    const recordingDeps = {
      now,
      t: (key: string, args?: Record<string, string>) => {
        if (args && key.startsWith('journey.back')) recorded.push(args)
        return key
      },
    } as unknown as DiaryViewDeps
    const anniversary = mount(
      [
        weekAgo({
          capturedAt: new Date(2026, 9, 9, 1).toISOString(),
          diaryCard: { localDayKey: '2026-10-08', title: null, labels: [] },
        }),
      ],
      recordingDeps,
    )

    expect(anniversary?.period).toBe('week')
    expect(recorded[0]?.day).toBe('8')
  })
})
