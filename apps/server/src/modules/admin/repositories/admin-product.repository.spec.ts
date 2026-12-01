import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Prisma } from '@prisma/client'
import { AdminProductRepository } from './admin-product.repository'
const mocks = vi.hoisted(() => ({ queryRaw: vi.fn(), findMany: vi.fn() }))
vi.mock('../../../services/db/prisma', () => ({
  prisma: {
    $queryRaw: mocks.queryRaw,
    user: { findMany: mocks.findMany },
  },
}))
vi.mock('../../../services/auth/config', () => ({
  adminEmails: () => new Set(['owner@tides.app']),
}))
const complete = {
  astrologyEnabled: true,
  birthDate: new Date('1990-04-12'),
  birthTime: '10:30',
  birthPlace: 'Barcelona',
  birthPlaceLat: 41.4,
  birthPlaceLng: 2.2,
}

describe('[AdminProductRepository]', () => {
  beforeEach(() => vi.clearAllMocks())
  it('Given incomplete or invalid astrology profiles, should count only the server-effective layer', async () => {
    mocks.findMany.mockResolvedValue([
      complete,
      { ...complete, birthTime: null },
      { ...complete, birthPlace: ' ' },
      { ...complete, birthPlaceLat: 95 },
      { ...complete, birthDate: new Date('2027-01-01') },
      { ...complete, astrologyEnabled: false },
    ])
    expect(await new AdminProductRepository().countEffectiveAstrology(new Date('2026-09-20'))).toBe(
      1,
    )
    expect(mocks.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { email: { notIn: ['owner@tides.app'] }, astrologyEnabled: true },
      }),
    )
  })
  it('Given the same profiles, should count the asked-for layers that are incomplete with the same rule', async () => {
    mocks.findMany.mockResolvedValue([
      complete,
      { ...complete, birthTime: null },
      { ...complete, birthPlace: ' ' },
      { ...complete, birthPlaceLat: 95 },
      { ...complete, birthDate: new Date('2027-01-01') },
      { ...complete, astrologyEnabled: false },
    ])
    expect(await new AdminProductRepository().countAstrologyIntent(new Date('2026-09-20'))).toEqual({
      effective: 1,
      incomplete: 4,
    })
  })
  it('Given engagement aggregation, should count distinct check-in days across all non-admin accounts', async () => {
    mocks.queryRaw.mockResolvedValue([])
    await new AdminProductRepository().getCounts(new Date('2026-09-13'), new Date('2026-08-21'))
    const query = mocks.queryRaw.mock.calls[0]![0] as Prisma.Sql
    expect(query.sql).toContain('COUNT(DISTINCT COALESCE("localDayKey"')
    expect(query.sql).toContain('e.month_days >= 2')
    expect(query.values).toContain('owner@tides.app')
    expect(query.sql).not.toContain('LIMIT')
    expect(query.sql).not.toContain('AT TIME ZONE')
  })
})
