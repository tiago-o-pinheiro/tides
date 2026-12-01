import { describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  getLatestBuildUsers: vi.fn(),
  countUnsighted: vi.fn(),
}))
vi.mock('../repositories/admin-clients.repository', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../repositories/admin-clients.repository')>()),
  AdminClientsRepository: class {
    getLatestBuildUsers = mocks.getLatestBuildUsers
    countUnsighted = mocks.countUnsighted
  },
}))

const { GetClientsUseCase } = await import('./get-clients.use-case')

const now = new Date('2026-10-19T16:00:00.000Z')
const firstSeenAt = new Date('2026-10-01T09:00:00.000Z')
const lastSeenAt = new Date('2026-10-19T15:00:00.000Z')
const build = (platform: string, appVersion: string, users: number) => ({
  platform,
  appVersion,
  users,
  firstSeenAt,
  lastSeenAt,
})

describe('[GetClientsUseCase]', () => {
  it('Given each person at their latest build, should sort each platform newest first, put the unsighted people last as unknown, and sum to the people', async () => {
    mocks.getLatestBuildUsers.mockResolvedValue([
      build('ios', '1.0.4', 1),
      build('android', '1.0.9', 1),
      build('ios', '1.1.0', 2),
      build('android', '1.0.12', 31),
    ])
    mocks.countUnsighted.mockResolvedValue(5)

    const result = await new GetClientsUseCase().execute(now)

    const since = new Date('2026-09-19T16:00:00.000Z')
    expect(mocks.getLatestBuildUsers).toHaveBeenCalledWith(since)
    expect(mocks.countUnsighted).toHaveBeenCalledWith(since)
    expect(result.windowDays).toBe(30)
    expect(result.serverActive).toBe(40)
    expect(result.rows.map((row) => [row.platform, row.appVersion, row.users.value])).toEqual([
      ['android', '1.0.12', 31],
      ['android', '1.0.9', 1],
      ['ios', '1.1.0', 2],
      ['ios', '1.0.4', 1],
      ['unknown', null, 5],
    ])
    expect(result.rows[0]).toMatchObject({
      firstSeenAt: '2026-10-01T09:00:00.000Z',
      lastSeenAt: '2026-10-19T15:00:00.000Z',
    })
    expect(result.rows[4]).toMatchObject({ firstSeenAt: null, lastSeenAt: null })
    expect(result.oldestActive).toEqual([
      { platform: 'android', appVersion: '1.0.9', users: { value: 1, smallSample: true } },
      { platform: 'ios', appVersion: '1.0.4', users: { value: 1, smallSample: true } },
    ])
  })

  it('Given no sightings at all, should still return the unknown row', async () => {
    mocks.getLatestBuildUsers.mockResolvedValue([])
    mocks.countUnsighted.mockResolvedValue(0)

    const result = await new GetClientsUseCase().execute(now)

    expect(result.rows).toEqual([
      {
        platform: 'unknown',
        appVersion: null,
        users: { value: 0, smallSample: true },
        firstSeenAt: null,
        lastSeenAt: null,
      },
    ])
    expect(result.serverActive).toBe(0)
    expect(result.oldestActive).toEqual([])
  })
})
