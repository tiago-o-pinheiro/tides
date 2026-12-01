import { Prisma } from '@prisma/client'
import { describe, it, expect, vi, beforeEach } from 'vitest'

const updateSpy = vi.fn(async (args: { data: Record<string, unknown> }) => args)
const deleteManySpy = vi.fn(async (_args: { where: Record<string, unknown> }) => ({ count: 0 }))

vi.mock('../../auth/repositories/user.repository', () => {
  return {
    UserRepository: class {
      update = updateSpy
    },
  }
})

vi.mock('../../insights/repositories/insight-item.repository', () => {
  return {
    InsightItemRepository: class {
      deleteMany = deleteManySpy
    },
  }
})

import { RegenerateNatalChartUseCase } from './regenerate-natal-chart.use-case'

const SAGAN_DATE = new Date('1934-11-09')
const SAGAN_LAT = 40.7128
const SAGAN_LNG = -74.006

const USER_ID = 'user-test-id'

describe('[RegenerateNatalChartUseCase] full tier', () => {
  beforeEach(() => {
    updateSpy.mockClear()
    deleteManySpy.mockClear()
  })

  it('Given DOB + time + place, should return a chart with housesReliable: true and persist it on the user', async () => {
    const useCase = new RegenerateNatalChartUseCase()

    const chart = await useCase.execute({
      userId: USER_ID,
      birthDate: SAGAN_DATE,
      birthTime: '17:05',
      birthPlace: 'New York, NY',
      birthPlaceLat: SAGAN_LAT,
      birthPlaceLng: SAGAN_LNG,
    })

    expect(chart).not.toBeNull()
    if (!chart) return
    expect(chart.tier).toBe('full')
    expect(chart.housesReliable).toBe(true)

    expect(updateSpy).toHaveBeenCalledTimes(1)
    const updateArgs = updateSpy.mock.calls[0]?.[0] as {
      where: { id: string }
      data: { natalChart: unknown }
    }
    expect(updateArgs.where).toEqual({ id: USER_ID })
    expect(updateArgs.data.natalChart).toBe(chart)
  })

  it('Given a chart write, should invalidate the day-cache canned-daily rows so the next compute runs fresh (BLK-1)', async () => {
    const useCase = new RegenerateNatalChartUseCase()

    await useCase.execute({
      userId: USER_ID,
      birthDate: SAGAN_DATE,
      birthTime: '17:05',
      birthPlace: 'New York, NY',
      birthPlaceLat: SAGAN_LAT,
      birthPlaceLng: SAGAN_LNG,
    })

    expect(deleteManySpy).toHaveBeenCalledTimes(1)
    const deleteArgs = deleteManySpy.mock.calls[0]?.[0] as {
      where: {
        userId: string
        cadence: string
        source: string
        moodEntryId: null
      }
    }
    expect(deleteArgs.where).toEqual({
      userId: USER_ID,
      cadence: 'daily',
      source: 'canned',
      moodEntryId: null,
    })
  })
})

describe('[RegenerateNatalChartUseCase] incomplete package', () => {
  beforeEach(() => {
    updateSpy.mockClear()
    deleteManySpy.mockClear()
  })

  it('Given DOB + place but no time, should return null and clear any persisted chart', async () => {
    const useCase = new RegenerateNatalChartUseCase()

    const chart = await useCase.execute({
      userId: USER_ID,
      birthDate: SAGAN_DATE,
      birthTime: null,
      birthPlace: 'New York, NY',
      birthPlaceLat: SAGAN_LAT,
      birthPlaceLng: SAGAN_LNG,
    })

    expect(chart).toBeNull()

    expect(updateSpy).toHaveBeenCalledTimes(1)
    const updateArgs = updateSpy.mock.calls[0]?.[0] as {
      data: { natalChart: unknown }
    }
    expect(updateArgs.data.natalChart).toBe(Prisma.DbNull)
  })
})

describe('[RegenerateNatalChartUseCase] no chart', () => {
  beforeEach(() => {
    updateSpy.mockClear()
    deleteManySpy.mockClear()
  })

  it('Given a no-chart write, should still invalidate the day-cache canned-daily rows (tier downgrade also shifts ranking — BLK-1)', async () => {
    const useCase = new RegenerateNatalChartUseCase()

    await useCase.execute({
      userId: USER_ID,
      birthDate: SAGAN_DATE,
      birthTime: null,
      birthPlaceLat: null,
      birthPlaceLng: null,
    })

    expect(deleteManySpy).toHaveBeenCalledTimes(1)
    const deleteArgs = deleteManySpy.mock.calls[0]?.[0] as {
      where: {
        userId: string
        cadence: string
        source: string
        moodEntryId: null
      }
    }
    expect(deleteArgs.where).toEqual({
      userId: USER_ID,
      cadence: 'daily',
      source: 'canned',
      moodEntryId: null,
    })
  })

  it('Given DOB but no place, should return null and persist Prisma.DbNull', async () => {
    const useCase = new RegenerateNatalChartUseCase()

    const result = await useCase.execute({
      userId: USER_ID,
      birthDate: SAGAN_DATE,
      birthTime: null,
      birthPlaceLat: null,
      birthPlaceLng: null,
    })

    expect(result).toBeNull()
    expect(updateSpy).toHaveBeenCalledTimes(1)
    const updateArgs = updateSpy.mock.calls[0]?.[0] as {
      where: { id: string }
      data: { natalChart: unknown }
    }
    expect(updateArgs.where).toEqual({ id: USER_ID })
    expect(updateArgs.data.natalChart).toBe(Prisma.DbNull)
  })

  it('Given no DOB, should return null and persist Prisma.DbNull', async () => {
    const useCase = new RegenerateNatalChartUseCase()

    const result = await useCase.execute({
      userId: USER_ID,
      birthDate: null,
      birthTime: null,
      birthPlaceLat: SAGAN_LAT,
      birthPlaceLng: SAGAN_LNG,
    })

    expect(result).toBeNull()
    expect(updateSpy).toHaveBeenCalledTimes(1)
    const updateArgs = updateSpy.mock.calls[0]?.[0] as {
      data: { natalChart: unknown }
    }
    expect(updateArgs.data.natalChart).toBe(Prisma.DbNull)
  })
})
