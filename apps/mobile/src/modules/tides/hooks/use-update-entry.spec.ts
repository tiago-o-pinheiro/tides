import { beforeEach, expect, it, vi } from 'vitest'
import type { Models } from '@tides/models'

const mocks = vi.hoisted(() => ({ invalidate: vi.fn(), setData: vi.fn(), replace: vi.fn() }))
vi.mock('@tides/react-kit', () => ({ invalidateQueries: mocks.invalidate, setQueryData: mocks.setData, useMutation: vi.fn() }))
vi.mock('../../../core/services/auth', () => ({ apiClient: {} }))
vi.mock('./journey-list-cache', () => ({ replaceJourneyEntry: mocks.replace }))
vi.mock('./use-local-day-range', () => ({ getLocalDayRange: () => ({ from: 'today' }) }))

import { applyUpdatedEntry } from './use-update-entry'

beforeEach(() => vi.clearAllMocks())

it('invalidates both Ecos reads when an edited entry lands and retains the existing cache updates', () => {
  const updated = { id: 'entry', userId: 'owner' } as Models.MoodEntry
  applyUpdatedEntry(updated)
  expect(mocks.invalidate).toHaveBeenCalledWith(['echoes-overview', 'owner'])
  expect(mocks.invalidate).toHaveBeenCalledWith(['open-threads', 'owner'])
  expect(mocks.setData).toHaveBeenCalledWith(['mood-entries', 'today', 'today'], updated)
  expect(mocks.replace).toHaveBeenCalledWith('entry', updated)
})
