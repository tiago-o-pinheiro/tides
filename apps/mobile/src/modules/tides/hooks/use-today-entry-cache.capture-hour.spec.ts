import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Models } from '@tides/models'

const mocks = vi.hoisted(() => ({ secure: new Map<string, string>() }))

vi.mock('expo-secure-store', () => ({
  isAvailableAsync: async () => true,
  getItemAsync: async (key: string) => mocks.secure.get(key) ?? null,
  setItemAsync: async (key: string, value: string) => { mocks.secure.set(key, value) },
  deleteItemAsync: async (key: string) => { mocks.secure.delete(key) },
}))
vi.mock('../../../core/services/auth/auth-store', () => ({
  authStore: { getState: () => ({ user: { id: 'user-1' } }) },
}))

import { writeTodayEntryCache } from './use-today-entry-cache'

const entry: Models.MoodEntry = {
  id: 'e1',
  userId: 'user-1',
  intensity: 3,
  descriptor: 'steady',
  reflection: 'a quiet morning',
  capturedAt: '2026-06-02T08:00:00.000Z',
  createdAt: '2026-06-02T08:00:01.000Z',
  updatedAt: '2026-06-02T08:00:01.000Z',
  captureLocalHour: 22,
}

describe('[today entry cache] the capture hour stays in memory', () => {
  beforeEach(() => mocks.secure.clear())

  it('Given today entry carrying a capture hour, should write no capture hour', async () => {
    writeTodayEntryCache('2026-06-02T00:00:00.000Z', entry)
    for (let index = 0; index < 10; index += 1) await Promise.resolve()

    const stored = [...mocks.secure.values()].join('\n')
    expect(stored).toContain('"id":"e1"')
    expect(stored).not.toContain('captureLocalHour')
  })
})
