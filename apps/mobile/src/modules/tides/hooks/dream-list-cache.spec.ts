import { beforeEach, describe, expect, it, vi } from 'vitest'
import { clearQueryStore, getQueryData } from '@tides/react-kit'
import { type Models } from '@tides/models'

const disk = vi.hoisted(() => ({ dreams: null as Models.DreamEntry[] | null }))

vi.mock('../../../core/services/auth', () => ({
  authStore: { getState: () => ({ user: { id: 'u1' } }) },
}))

vi.mock('../../../core/services/cache', () => ({
  dreamsCache: {
    read: () => disk.dreams,
    write: (next: Models.DreamEntry[]) => {
      disk.dreams = next
    },
  },
}))

import {
  dreamOnDay,
  dreamsKey,
  forgetPendingDream,
  keepDream,
  mergeDreams,
  rememberDreams,
  todayDreamKey,
} from './dream-list-cache'

const dream = (id: string, localDayKey: string, text = 'the sea'): Models.DreamEntry => ({
  id,
  userId: 'u1',
  localDayKey,
  capturedAt: `${localDayKey}T07:00:00.000Z`,
  moodSlot: 2,
  descriptor: 'steady',
  text,
  createdAt: `${localDayKey}T07:00:01.000Z`,
  updatedAt: `${localDayKey}T07:00:01.000Z`,
})

describe('[dream-list-cache]', () => {
  beforeEach(() => {
    clearQueryStore()
    disk.dreams = null
  })

  it('Given a pending dream and the server row for the same day, should keep one dream — the server one', () => {
    const merged = mergeDreams([dream('pending:1', '2026-10-09')], [dream('real-1', '2026-10-09')])

    expect(merged.map((entry) => entry.id)).toEqual(['real-1'])
  })

  it('Given dreams from different fetches, should keep them all, newest day first', () => {
    const merged = mergeDreams(
      [dream('a', '2026-10-01')],
      [dream('c', '2026-10-09'), dream('b', '2026-10-05')],
    )

    expect(merged.map((entry) => entry.localDayKey)).toEqual(['2026-10-09', '2026-10-05', '2026-10-01'])
  })

  it('Given a fetch without a day the device still holds offline, should not drop the offline dream', () => {
    rememberDreams([dream('pending:1', '2026-10-09')])
    rememberDreams([dream('real-0', '2026-10-08')])

    expect(dreamOnDay('2026-10-09')?.id).toBe('pending:1')
  })

  it("Given a kept dream, should land in the list, on disk and in today's slot", () => {
    keepDream(dream('real-1', '2026-10-09'))

    expect(getQueryData<Models.DreamEntry[]>(dreamsKey('u1'))?.map((entry) => entry.id)).toEqual(['real-1'])
    expect(disk.dreams?.map((entry) => entry.id)).toEqual(['real-1'])
    expect(getQueryData(todayDreamKey('u1', '2026-10-09'))).toMatchObject({ id: 'real-1' })
  })

  it("Given a pending dream the server refused, should forget it and empty that day's slot", () => {
    keepDream(dream('pending:1', '2026-10-09'))

    forgetPendingDream('pending:1')

    expect(dreamOnDay('2026-10-09')).toBeNull()
    expect(getQueryData(todayDreamKey('u1', '2026-10-09'))).toBeNull()
  })

  it('Given a cold start, should read the dreams kept on disk', () => {
    disk.dreams = [dream('real-1', '2026-10-02')]

    expect(dreamOnDay('2026-10-02')?.id).toBe('real-1')
  })
})
