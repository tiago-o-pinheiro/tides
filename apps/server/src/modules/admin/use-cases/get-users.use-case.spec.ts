import { describe, expect, it, vi } from 'vitest'
import { GetUsersUseCase } from './get-users.use-case'
const getPage = vi.hoisted(() => vi.fn())
vi.mock('../repositories/admin-users.repository', () => ({
  AdminUsersRepository: class {
    getPage = getPage
  },
}))

describe('[GetUsersUseCase]', () => {
  it('Given an older account, should keep unknown sign-in distinct from a known check-in and preserve full pagination', async () => {
    getPage.mockResolvedValue({
      total: 650,
      rows: [
        {
          id: 'u',
          email: 'u@example.com',
          createdAt: new Date('2026-08-01'),
          onboardedAt: null,
          lastSignedInAt: null,
          lastActiveAt: new Date('2026-09-18'),
          lastCheckInAt: new Date('2026-09-18'),
          entriesLast30d: 4,
          entryCount: 7,
          sunSign: null,
          language: 'en',
          build: '1.1.0',
        },
      ],
    })
    const result = await new GetUsersUseCase().execute({
      limit: 50,
      offset: 600,
      filter: 'all',
      search: 'u@',
    })
    expect(result).toMatchObject({ total: 650, limit: 50, offset: 600 })
    expect(result.rows[0]).toMatchObject({
      lastSignedInAt: null,
      lastCheckInAt: '2026-09-18T00:00:00.000Z',
      build: '1.1.0',
    })
    expect(getPage).toHaveBeenCalledWith(
      expect.objectContaining({ offset: 600, search: 'u@' }),
      expect.any(Date),
    )
  })
})
