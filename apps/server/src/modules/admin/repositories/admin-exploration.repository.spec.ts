import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getNatalChartFromBirthData, isFullNatalChart } from '@tides/astro'
import { Prisma } from '@prisma/client'
import { AdminExplorationRepository } from './admin-exploration.repository'
import { explorationMoodDictionary } from './admin-exploration-sql'
import type { ExplorationOptions } from '../types/admin-exploration.types'
const mocks = vi.hoisted(() => ({ findMany: vi.fn(), queryRaw: vi.fn() }))
vi.mock('../../../services/db/prisma', () => ({
  prisma: { user: { findMany: mocks.findMany }, $queryRaw: mocks.queryRaw },
}))
vi.mock('../../../services/auth/config', () => ({
  adminEmails: () => new Set(['owner@tides.app']),
}))
const options: ExplorationOptions = {
  language: 'pt-br',
  basis: 'people',
  start: new Date('2026-09-13'),
  end: new Date('2026-09-20'),
  previousStart: new Date('2026-09-06'),
}
const birth = {
  birthDate: new Date('1990-04-12'),
  birthTime: '10:30',
  birthPlace: 'Barcelona',
  birthPlaceLat: 41.4,
  birthPlaceLng: 2.2,
}

describe('[AdminExplorationRepository]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.queryRaw.mockResolvedValue([])
  })

  it('Given stored charts without consent, complete birth data or reliable full geometry, should keep those accounts out of sign segmentation', async () => {
    const natalChart = getNatalChartFromBirthData(birth)
    expect(isFullNatalChart(natalChart)).toBe(true)
    const valid = { ...birth, id: 'valid', astrologyEnabled: true, natalChart }
    mocks.findMany.mockResolvedValue([
      valid,
      { ...valid, id: 'off', astrologyEnabled: false },
      { ...valid, id: 'missing-time', birthTime: null },
      { ...valid, id: 'bad-coordinates', birthPlaceLat: 200 },
      { ...valid, id: 'legacy', natalChart: { ...natalChart, tier: 'half' } },
      { ...valid, id: 'partial', natalChart: { ...natalChart, chartIntegrity: 'partial' } },
      {
        ...valid,
        id: 'bad-sign',
        natalChart: {
          ...natalChart,
          positions: {
            ...natalChart!.positions,
            sun: { ...natalChart!.positions.sun, sign: 'invented' },
          },
        },
      },
    ])
    const result = await new AdminExplorationRepository().getEligibleSigns(
      'es',
      new Date('2026-09-20'),
    )
    expect(result).toEqual([{ id: 'valid', sign: 'aries' }])
    expect(mocks.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { email: { notIn: ['owner@tides.app'] }, astrologyEnabled: true, language: 'es' },
      }),
    )
  })

  it('Given people basis, should rank separately by period and day, retain unknown moods, and never use intensity or reflections', async () => {
    await new AdminExplorationRepository().getAggregates(options, [{ id: 'u1', sign: 'aries' }])
    const query = mocks.queryRaw.mock.calls[0]![0] as Prisma.Sql
    expect(query.sql).toContain('WHERE period_rank = 1')
    expect(query.sql).toContain('AND day_rank = 1')
    expect(query.sql).toContain('m."capturedAt" >= p.start_at AND m."capturedAt" < p.end_at')
    expect(query.sql).toContain(
      'CASE WHEN m."moodSlot" BETWEEN 0 AND 4 THEN m."moodSlot" ELSE d.slot END',
    )
    expect(query.sql).toContain("'^[[:space:]]+|[[:space:]]+$'")
    expect(query.sql).not.toContain('intensity')
    expect(query.sql).not.toContain('reflection')
    expect(query.sql).not.toContain('AT TIME ZONE')
    expect(query.values).toContain('pt-br')
    expect(query.values).toContain('owner@tides.app')
    expect(query.values).toContain(JSON.stringify([{ id: 'u1', sign: 'aries' }]))
  })

  it('Given all-checkins basis, should keep every observation while sign totals continue to count distinct people', async () => {
    await new AdminExplorationRepository().getAggregates({ ...options, basis: 'checkins' }, [])
    const query = mocks.queryRaw.mock.calls[0]![0] as Prisma.Sql
    expect(query.sql).not.toContain('WHERE period_rank = 1')
    expect(query.sql).not.toContain('AND day_rank = 1')
    expect(query.sql).toContain(
      'SELECT \'sign\', period, NULL, sign, NULL, COUNT(*)::int, COUNT(DISTINCT "userId")::int',
    )
  })

  it('Given canonical and legacy multilingual descriptors, should use the same mood slots as the application', () => {
    const lookup = new Map(explorationMoodDictionary.map((entry) => [entry.word, entry.slot]))
    expect(lookup.get('bright')).toBe(0)
    expect(lookup.get('at ease')).toBe(1)
    expect(lookup.get('okay')).toBe(2)
    expect(lookup.get('restless')).toBe(3)
    expect(lookup.get('triste')).toBe(4)
    expect(lookup.get('en calma')).toBe(1)
    expect(lookup.get('pra baixo')).toBe(4)
    expect(lookup.has('a private sentence')).toBe(false)
  })

  it('Given cohort metrics, should restrict cohort outcomes to the period end and exclude negative time-to-entry durations', async () => {
    await new AdminExplorationRepository().getProductAggregates(options)
    const query = mocks.queryRaw.mock.calls[0]![0] as Prisma.Sql
    expect(query.sql).toContain('u.first_entry >= u."createdAt" AND u.first_entry < p.end_at')
    expect(query.sql).toContain('u."onboardedAt" < p.end_at')
    expect(query.sql).toContain('percentile_cont(0.5)')
    expect(query.values).toContain('pt-br')
  })
})
