import { describe, expect, it, vi } from 'vitest'
const kindRead = vi.hoisted(() => vi.fn())
vi.mock('../repositories/echoes-overview.repository', async (original) => ({
  ...(await original<object>()),
  EchoesOverviewRepository: class {
    latestForKind = kindRead
    firstDayKey = async () => null
  },
}))
import { GetEchoesOverviewUseCase } from './get-echoes-overview.use-case'
describe('Ecos dream source', () => {
  it('exposes dream evidence with its own discriminant and keeps legacy days intact', async () => {
    kindRead.mockImplementation(async (_user, kind) =>
      kind === 'theme'
        ? [
            {
              labelId: 'l',
              kind: 'theme',
              key: 'work',
              display: null,
              span: 'working all night',
              capturedAt: new Date('2026-10-29T08:00:00Z'),
              sourceKind: 'dream',
              sourceId: 'dream-1',
              localDayKey: '2026-10-29',
            },
          ]
        : [],
    )
    const overview = await new GetEchoesOverviewUseCase().execute('owner')
    expect(overview.themes[0]!.source).toEqual({
      kind: 'dream',
      id: 'dream-1',
      localDayKey: '2026-10-29',
    })
  })
})
