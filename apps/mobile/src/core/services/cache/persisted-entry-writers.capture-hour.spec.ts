import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Models } from '@tides/models'

const mocks = vi.hoisted(() => ({ storage: new Map<string, string>() }))

vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: async (key: string) => mocks.storage.get(key) ?? null,
    setItem: async (key: string, value: string) => { mocks.storage.set(key, value) },
    removeItem: async (key: string) => { mocks.storage.delete(key) },
  },
}))
vi.mock('./encrypted-storage', () => ({
  isEncryptedBlob: () => true,
  readEncryptedItem: (storage: { getItem: (key: string) => Promise<string | null> }, key: string) => storage.getItem(key),
  writeEncryptedItem: (storage: { setItem: (key: string, value: string) => Promise<void> }, key: string, value: string) =>
    storage.setItem(key, value),
}))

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

const load = async () => {
  vi.resetModules()
  const core = await import('./persisted-cache-core')
  core.setPersistedCacheUserId('user-1')
  return {
    simple: await import('./persisted-simple-caches'),
    drafts: await import('./persisted-edit-drafts'),
    domain: await import('./persisted-domain-caches'),
  }
}

const flush = async () => {
  for (let index = 0; index < 10; index += 1) await Promise.resolve()
}

const storedText = (): string => [...mocks.storage.values()].join('\n')

describe('[persisted entry writers] the capture hour stays in memory', () => {
  beforeEach(() => mocks.storage.clear())

  it('Given the journal list, should write no capture hour', async () => {
    const { simple } = await load()
    simple.journeyCache.write([entry])
    await flush()

    expect(storedText()).toContain('"id":"e1"')
    expect(storedText()).not.toContain('captureLocalHour')
    expect(simple.journeyCache.read()?.[0]?.captureLocalHour).toBe(22)
  })

  it('Given a kept edit draft that holds the entry, should write no capture hour', async () => {
    const { drafts } = await load()
    void drafts.keepEntryEditDraft('e1', { mood: 2, intensity: 3, note: 'edited', step: 1, entry })
    await flush()

    expect(storedText()).toContain('"id":"e1"')
    expect(storedText()).not.toContain('captureLocalHour')
  })

  it('Given a pinned memory thread whose source is the entry, should write no capture hour', async () => {
    const { domain } = await load()
    domain.memoryThreadCache.write({
      pinnedLocalDate: '2026-06-02',
      selection: {
        threadKey: 'k',
        label: 'the meeting',
        ageInDays: 7,
        ageBucket: 'week',
        sourceEntryId: 'e1',
        sourceEntry: entry,
        occurrenceEntryIds: ['e1'],
      },
      cooldown: {},
    })
    await flush()

    expect(storedText()).toContain('"sourceEntryId":"e1"')
    expect(storedText()).not.toContain('captureLocalHour')
  })
})
