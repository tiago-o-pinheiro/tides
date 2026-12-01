import { beforeEach, describe, expect, it, vi } from 'vitest'

const latest = vi.fn()
const first = vi.fn()
vi.mock('../repositories/echoes-overview.repository', async () => ({
  ...await vi.importActual('../repositories/echoes-overview.repository'),
  EchoesOverviewRepository: class { latestForKind = latest; firstDayKey = first },
}))
const { GetEchoesOverviewUseCase } = await import('./get-echoes-overview.use-case')

const mention = (kind: string) => ({
  labelId: kind, kind, key: kind, display: kind === 'theme' ? null : 'Marta', span: 'Hoy vi a Marta.',
  capturedAt: new Date('2026-10-29T10:00:00Z'), moodEntryId: 'e1', localDayKey: '2026-10-29',
})

describe('Ecos overview', () => {
  beforeEach(() => { latest.mockReset().mockResolvedValue([]); first.mockReset().mockResolvedValue(null) })

  it('returns the empty first-day state without inventing labels or a date', async () => {
    expect(await new GetEchoesOverviewUseCase().execute('u')).toEqual({ themes: [], people: [], places: [], firstDayKey: null })
  })

  it('keeps the first saved civil day when no extraction or labels exist', async () => {
    first.mockResolvedValue('2026-10-29')
    expect((await new GetEchoesOverviewUseCase().execute('u')).firstDayKey).toBe('2026-10-29')
  })

  it('uses four bounded reads and never calls day extras', async () => {
    latest.mockImplementation(async (_user, kind) => [mention(kind)])
    first.mockResolvedValue('2026-09-01')
    const result = await new GetEchoesOverviewUseCase().execute('u')
    expect(latest.mock.calls).toEqual([['u', 'theme', 6], ['u', 'person', 8], ['u', 'place', 8]])
    expect(first).toHaveBeenCalledExactlyOnceWith('u')
    expect(result.themes).toEqual([{
      label: { labelId: 'theme', kind: 'theme', key: 'theme', display: null },
      span: 'Hoy vi a Marta.', capturedAt: '2026-10-29T10:00:00.000Z',
      source: { kind: 'day', id: 'e1', localDayKey: '2026-10-29' },
    }])
    expect(result.people).toEqual([{ labelId: 'person', kind: 'person', key: 'person', display: 'Marta' }])
  })
})
