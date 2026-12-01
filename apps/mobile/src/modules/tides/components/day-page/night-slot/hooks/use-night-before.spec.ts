import { beforeEach, describe, expect, it, vi } from 'vitest'
import { type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({ query: vi.fn(), cached: [] as Models.MoodEntry[], persisted: [] as Models.MoodEntry[] }))
vi.mock('../../../../../../core/services/cache', () => ({ journeyCache: { read: () => mocks.persisted } }))
vi.mock('@tides/react-kit', () => ({ useQuery: mocks.query }))
vi.mock('@tides/ui/hooks/use-platform-feature', () => ({ usePlatformFeature: () => true }))
vi.mock('../../../../../../core/services/auth', () => ({ useAuth: () => ({ user: { id: 'u1', dreamJournalEnabled: true } }) }))
vi.mock('../../../../hooks/journey-list-cache', () => ({ readJourneyList: () => mocks.cached }))
vi.mock('../../../../hooks/dream-list-cache', () => ({ todayDreamKey: (_user: string, day: string) => ['dreams', day], dreamOnDay: () => null, isPendingDreamId: () => false }))
vi.mock('../../../../hooks/use-today-dream', () => ({ fetchDreamOn: vi.fn() }))
vi.mock('../../../../lib/dream-journal-on', () => ({ dreamJournalOn: () => true }))

import { useNightBefore } from './use-night-before'

const entry = (localDayKey?: string | null): Models.MoodEntry => ({
  id: 'e1', userId: 'u1', intensity: 2, moodSlot: 2, descriptor: 'steady', reflection: 'words',
  capturedAt: '2026-10-29T23:30:00.000Z', createdAt: '2026-10-29T23:30:00.000Z', updatedAt: '2026-10-29T23:30:00.000Z',
  ...(localDayKey === undefined ? {} : { diaryCard: { localDayKey, title: null, labels: [] } }),
})

beforeEach(() => { mocks.query.mockReset(); mocks.query.mockReturnValue({ data: undefined }); mocks.cached = []; mocks.persisted = [] })

describe('[useNightBefore]', () => {
  it('uses the persisted civil day even when the instant falls on another day in the current timezone', () => {
    useNightBefore(entry('2026-10-30'))
    expect(mocks.query).toHaveBeenCalledWith(expect.objectContaining({ queryKey: ['dreams', '2026-10-30'], enabled: true }))
  })

  it('uses the matching archived entry persisted day when the day endpoint omits its card', () => {
    mocks.cached = [entry('2026-10-30')]
    useNightBefore(entry())
    expect(mocks.query).toHaveBeenCalledWith(expect.objectContaining({ queryKey: ['dreams', '2026-10-30'], enabled: true }))
  })

  it('uses the persisted day of an entry beyond the first Diario page', () => {
    mocks.persisted = [entry('2026-10-30')]
    useNightBefore(entry())
    expect(mocks.query).toHaveBeenCalledWith(expect.objectContaining({ queryKey: ['dreams', '2026-10-30'], enabled: true }))
  })

  it('omits the slot and does not fetch when no persisted day exists', () => {
    expect(useNightBefore(entry())).toBeNull()
    expect(mocks.query).toHaveBeenCalledWith(expect.objectContaining({ enabled: false }))
  })
})
