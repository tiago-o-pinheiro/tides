import { beforeEach, describe, expect, it, vi } from 'vitest'
import { type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  supported: vi.fn<() => boolean>(() => true),
  enabled: vi.fn<() => Promise<boolean>>(async () => true),
  canWrite: vi.fn<() => Promise<boolean>>(async () => true),
  save: vi.fn<(write: unknown) => Promise<void>>(async () => undefined),
  capture: vi.fn(),
}))

vi.mock('./apple-health-availability', () => ({ isAppleHealthSupportedHere: mocks.supported }))
vi.mock('./apple-health-pref', () => ({ readAppleHealthEnabled: mocks.enabled }))
vi.mock('./healthkit-adapter', () => ({
  canWriteStateOfMind: mocks.canWrite,
  saveStateOfMind: mocks.save,
}))
vi.mock('@sentry/react-native', () => ({ captureException: mocks.capture }))

import { recordMomentToHealth } from './record-moment-to-health'

const entry = (overrides: Partial<Models.MoodEntry> = {}): Models.MoodEntry =>
  ({
    id: 'entry-1',
    userId: 'u1',
    intensity: 4,
    moodSlot: 4,
    descriptor: 'sad',
    reflection: 'the private sentence',
    capturedAt: '2026-10-10T20:15:00.000Z',
    createdAt: '2026-10-10T20:15:00.000Z',
    updatedAt: '2026-10-10T20:15:00.000Z',
    ...overrides,
  }) as Models.MoodEntry

describe('[recordMomentToHealth]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.supported.mockReturnValue(true)
    mocks.enabled.mockResolvedValue(true)
    mocks.canWrite.mockResolvedValue(true)
    mocks.save.mockResolvedValue(undefined)
  })

  it('Given the toggle is on, should write the sample keyed to the entry id', async () => {
    await recordMomentToHealth(entry())

    expect(mocks.save).toHaveBeenCalledWith({
      kind: 'dailyMood',
      date: new Date('2026-10-10T20:15:00.000Z'),
      valence: -0.57,
      labels: ['sad'],
      syncIdentifier: 'entry-1',
      syncVersion: Date.parse('2026-10-10T20:15:00.000Z'),
    })
  })

  it('Given the toggle is off, should write nothing', async () => {
    mocks.enabled.mockResolvedValue(false)

    await recordMomentToHealth(entry())

    expect(mocks.save).not.toHaveBeenCalled()
  })

  it('Given a pending outbox id, should never write', async () => {
    await recordMomentToHealth(entry({ id: 'pending:1760:1' }))

    expect(mocks.save).not.toHaveBeenCalled()
    expect(mocks.enabled).not.toHaveBeenCalled()
  })

  it('Given Android or iOS 17, should not read the preference or touch HealthKit', async () => {
    mocks.supported.mockReturnValue(false)

    await recordMomentToHealth(entry())

    expect(mocks.enabled).not.toHaveBeenCalled()
    expect(mocks.canWrite).not.toHaveBeenCalled()
    expect(mocks.save).not.toHaveBeenCalled()
  })

  it('Given an entry without a moodSlot, should write nothing even with the toggle on and access granted', async () => {
    await recordMomentToHealth(entry({ moodSlot: null, descriptor: 'sad' }))

    expect(mocks.save).not.toHaveBeenCalled()
  })

  it('Given a malformed entry, should resolve silently instead of rejecting', async () => {
    await expect(recordMomentToHealth(undefined as never)).resolves.toBeUndefined()
  })

  it('Given write access was revoked in Health, should write nothing', async () => {
    mocks.canWrite.mockResolvedValue(false)

    await recordMomentToHealth(entry())

    expect(mocks.save).not.toHaveBeenCalled()
  })

  it('Given an edit, should send a higher sync version so the earlier sample is replaced', async () => {
    await recordMomentToHealth(entry())
    await recordMomentToHealth(entry({ updatedAt: '2026-10-10T20:40:00.000Z', intensity: 2 }))

    const [first, second] = mocks.save.mock.calls.map(
      ([write]) => write as { syncIdentifier: string; syncVersion: number },
    )
    expect(second?.syncIdentifier).toBe(first?.syncIdentifier)
    expect(second?.syncVersion).toBeGreaterThan(first?.syncVersion ?? Infinity)
  })

  it('Given the write fails, should resolve silently and report without any entry text', async () => {
    mocks.save.mockRejectedValue(new Error('HealthKit refused'))

    await expect(recordMomentToHealth(entry())).resolves.toBeUndefined()

    const reported = JSON.stringify(mocks.capture.mock.calls)
    expect(reported).not.toContain('the private sentence')
    expect(mocks.capture).toHaveBeenCalledTimes(1)
  })
})
