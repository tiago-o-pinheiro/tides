import { FormatRegistry } from '@sinclair/typebox'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))
FormatRegistry.Set('date', (value) => ISO_DATE.test(value))
FormatRegistry.Set('email', (value) => EMAIL.test(value))

const getUniqueSpy = vi.fn()
const updateSpy = vi.fn()

vi.mock('../../auth/repositories/user.repository', () => {
  return {
    UserRepository: class {
      getUnique = getUniqueSpy
      update = updateSpy
    },
  }
})

const regenerateSpy = vi.fn(async () => null)

vi.mock('./regenerate-natal-chart.use-case', () => {
  return {
    RegenerateNatalChartUseCase: class {
      execute = regenerateSpy
    },
  }
})

const dispatchNatalStorySpy = vi.fn(async () => null)

vi.mock('../../insights/use-cases/dispatch-natal-story.use-case', () => {
  return {
    DispatchNatalStoryUseCase: class {
      execute = dispatchNatalStorySpy
    },
  }
})

const countSpy = vi.fn(async () => 0)

vi.mock('../../mood-entry/repositories/mood-entry.repository', () => {
  return {
    MoodEntryRepository: class {
      count = countSpy
    },
  }
})

const deleteNatalSpy = vi.fn(async () => ({ count: 0 }))

vi.mock('../../insights/repositories/insight-item.repository', () => {
  return {
    InsightItemRepository: class {
      deleteMany = deleteNatalSpy
    },
  }
})

import { UpdateMeUseCase } from './update-me.use-case'

const USER_ID = 'user-test-id'

const baseUserRow = {
  id: USER_ID,
  email: 'user@example.com',
  language: 'en' as const,
  theme: 'light' as const,
  createdAt: new Date('2026-01-01T00:00:00Z'),
  locationLabel: null,
  locationLat: null,
  locationLng: null,
  birthDate: null as Date | null,
  birthTime: null as string | null,
  birthPlace: null as string | null,
  birthPlaceLat: null as number | null,
  birthPlaceLng: null as number | null,
  natalChart: null,
  name: null as string | null,
  onboardedAt: new Date('2026-01-01T00:00:00Z'),
  aiReflectionsEnabled: true,
  astrologyEnabled: false,
  isPremium: false,
  trialEndsAt: null as Date | null,
}

describe('[UpdateMeUseCase] birth-data identity-hygiene lock', () => {
  beforeEach(() => {
    getUniqueSpy.mockReset()
    updateSpy.mockReset()
    regenerateSpy.mockClear()
    dispatchNatalStorySpy.mockClear()
    deleteNatalSpy.mockClear()
    countSpy.mockClear()
  })

  it('Given an account with stored entries, when an unrelated preference is patched, should still report entryCount so the client cannot lose it', async () => {
    updateSpy.mockResolvedValueOnce({ ...baseUserRow, language: 'es' })
    countSpy.mockResolvedValueOnce(37)

    const result = await new UpdateMeUseCase().execute(USER_ID, { language: 'es' })

    expect(result.entryCount).toBe(37)
  })

  it('Given a legacy Catalan preference, should persist and return Spanish', async () => {
    updateSpy.mockResolvedValueOnce({ ...baseUserRow, language: 'es' })

    const result = await new UpdateMeUseCase().execute(USER_ID, { language: 'ca' })

    expect(updateSpy).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ language: 'es' }) }),
    )
    expect(result.language).toBe('es')
  })

  it('Given a user with a birthDate already set, when birthDate is changed to a new date, should regenerate the chart and invalidate the natal story for all locales', async () => {
    getUniqueSpy.mockResolvedValueOnce({
      ...baseUserRow,
      birthDate: new Date('1990-04-12'),
      birthTime: '09:00',
      birthPlace: 'Barcelona, Spain',
      birthPlaceLat: 41.3851,
      birthPlaceLng: 2.1734,
      astrologyEnabled: true,
    })
    regenerateSpy.mockResolvedValueOnce({ ascendant: 'Leo' } as never)
    updateSpy.mockResolvedValueOnce({
      ...baseUserRow,
      birthDate: new Date('1991-05-13'),
      birthTime: '09:00',
      birthPlace: 'Barcelona, Spain',
      birthPlaceLat: 41.3851,
      birthPlaceLng: 2.1734,
      astrologyEnabled: true,
    })

    const useCase = new UpdateMeUseCase()
    await expect(
      useCase.execute(USER_ID, { birthDate: '1991-05-13' }),
    ).resolves.toMatchObject({ birthDate: '1991-05-13' })

    expect(updateSpy).toHaveBeenCalledOnce()
    expect(regenerateSpy).toHaveBeenCalledOnce()
    expect(dispatchNatalStorySpy).not.toHaveBeenCalled()
    expect(deleteNatalSpy).toHaveBeenCalledOnce()
    expect(deleteNatalSpy).toHaveBeenCalledWith({
      where: { userId: USER_ID, cadence: 'natal-story' },
    })
  })

  it('Given a user with a birthDate already set, when the same birthDate is re-saved (byte-identical), should NOT invalidate the natal story', async () => {
    getUniqueSpy.mockResolvedValueOnce({
      ...baseUserRow,
      birthDate: new Date('1990-04-12'),
    })
    updateSpy.mockResolvedValueOnce({
      ...baseUserRow,
      birthDate: new Date('1990-04-12'),
    })

    const useCase = new UpdateMeUseCase()
    await expect(
      useCase.execute(USER_ID, { birthDate: '1990-04-12' }),
    ).resolves.toMatchObject({ birthDate: '1990-04-12' })

    expect(updateSpy).toHaveBeenCalledOnce()
    expect(deleteNatalSpy).not.toHaveBeenCalled()
  })

  it('Given a user with birthPlace already set, when birthPlace is mutated, should reject with BIRTH_DATA_LOCKED 409', async () => {
    getUniqueSpy.mockResolvedValueOnce({
      ...baseUserRow,
      birthPlace: 'Barcelona, Spain',
      birthPlaceLat: 41.3851,
      birthPlaceLng: 2.1734,
    })

    const useCase = new UpdateMeUseCase()
    await expect(
      useCase.execute(USER_ID, {
        birthPlace: 'Madrid, Spain',
        birthPlaceLat: 40.4168,
        birthPlaceLng: -3.7038,
      }),
    ).rejects.toMatchObject({
      code: 'BIRTH_DATA_LOCKED',
      statusCode: 409,
    })

    expect(updateSpy).not.toHaveBeenCalled()
  })

  it('Given a user with birthPlace already set, when only birthPlaceLat/Lng are sent, should still reject', async () => {
    getUniqueSpy.mockResolvedValueOnce({
      ...baseUserRow,
      birthPlace: 'Barcelona, Spain',
      birthPlaceLat: 41.3851,
      birthPlaceLng: 2.1734,
    })

    const useCase = new UpdateMeUseCase()
    await expect(
      useCase.execute(USER_ID, {
        birthPlaceLat: 40.4168,
        birthPlaceLng: -3.7038,
      }),
    ).rejects.toMatchObject({
      code: 'BIRTH_DATA_LOCKED',
      statusCode: 409,
    })
  })

  it('Given a user with birthPlace already set, when birthPlace/Lat/Lng are all cleared to null, should succeed despite the lock (the withdrawal path)', async () => {
    getUniqueSpy.mockResolvedValueOnce({
      ...baseUserRow,
      birthDate: new Date('1990-04-12'),
      birthPlace: 'Barcelona, Spain',
      birthPlaceLat: 41.3851,
      birthPlaceLng: 2.1734,
    })
    regenerateSpy.mockResolvedValueOnce(null)
    updateSpy.mockResolvedValueOnce({
      ...baseUserRow,
      birthDate: null,
      birthPlace: null,
      birthPlaceLat: null,
      birthPlaceLng: null,
    })

    const useCase = new UpdateMeUseCase()
    await expect(
      useCase.execute(USER_ID, {
        birthDate: null,
        birthTime: null,
        birthPlace: null,
        birthPlaceLat: null,
        birthPlaceLng: null,
      }),
    ).resolves.toMatchObject({ birthPlace: null, natalChart: null })

    expect(updateSpy).toHaveBeenCalledOnce()
    expect(regenerateSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        birthDate: null,
        birthPlaceLat: null,
        birthPlaceLng: null,
      }),
    )
  })

  it('Given a user with birthPlace already set, when birthPlace is blanked but new coordinates are sent alongside it, should clear the coordinates rather than admit them (a disguised replacement, not a clear)', async () => {
    getUniqueSpy.mockResolvedValueOnce({
      ...baseUserRow,
      birthPlace: 'Barcelona, Spain',
      birthPlaceLat: 41.3851,
      birthPlaceLng: 2.1734,
    })
    regenerateSpy.mockResolvedValueOnce(null)
    updateSpy.mockResolvedValueOnce({
      ...baseUserRow,
      birthPlace: null,
      birthPlaceLat: null,
      birthPlaceLng: null,
    })

    const useCase = new UpdateMeUseCase()
    await expect(
      useCase.execute(USER_ID, {
        birthPlace: null,
        birthPlaceLat: 40.4168,
        birthPlaceLng: -3.7038,
      }),
    ).resolves.toMatchObject({ birthPlace: null })

    expect(updateSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          birthPlace: null,
          birthPlaceLat: null,
          birthPlaceLng: null,
        }),
      }),
    )
  })

  it('Given a user with empty birthPlace, when birthPlace is set for the first time, should succeed', async () => {
    getUniqueSpy.mockResolvedValueOnce({ ...baseUserRow })
    updateSpy.mockResolvedValueOnce({
      ...baseUserRow,
      birthPlace: 'Barcelona, Spain',
      birthPlaceLat: 41.3851,
      birthPlaceLng: 2.1734,
    })

    const useCase = new UpdateMeUseCase()
    await expect(
      useCase.execute(USER_ID, {
        birthPlace: 'Barcelona, Spain',
        birthPlaceLat: 41.3851,
        birthPlaceLng: 2.1734,
      }),
    ).resolves.toMatchObject({ birthPlace: 'Barcelona, Spain' })

    expect(updateSpy).toHaveBeenCalledOnce()
  })

  it('Given a user with birthDate already set, when birthTime is changed to a new value, should invalidate the natal story (a different Ascendant is now the truth)', async () => {
    getUniqueSpy.mockResolvedValueOnce({
      ...baseUserRow,
      birthDate: new Date('1990-04-12'),
      birthTime: '09:00',
      birthPlace: 'Barcelona, Spain',
      birthPlaceLat: 41.3851,
      birthPlaceLng: 2.1734,
      astrologyEnabled: true,
    })
    regenerateSpy.mockResolvedValueOnce({ ascendant: 'Leo' } as never)
    updateSpy.mockResolvedValueOnce({
      ...baseUserRow,
      birthDate: new Date('1990-04-12'),
      birthTime: '14:30',
      birthPlace: 'Barcelona, Spain',
      birthPlaceLat: 41.3851,
      birthPlaceLng: 2.1734,
      astrologyEnabled: true,
    })

    const useCase = new UpdateMeUseCase()
    await expect(
      useCase.execute(USER_ID, { birthTime: '14:30' }),
    ).resolves.toMatchObject({ birthTime: '14:30' })

    expect(getUniqueSpy).toHaveBeenCalledOnce()
    expect(updateSpy).toHaveBeenCalledOnce()
    expect(deleteNatalSpy).toHaveBeenCalledOnce()
    expect(dispatchNatalStorySpy).not.toHaveBeenCalled()
  })

  it('Given a user with birthTime already set, when the same birthTime is re-saved (byte-identical), should NOT invalidate the natal story', async () => {
    getUniqueSpy.mockResolvedValueOnce({
      ...baseUserRow,
      birthDate: new Date('1990-04-12'),
      birthTime: '09:00',
    })
    updateSpy.mockResolvedValueOnce({
      ...baseUserRow,
      birthDate: new Date('1990-04-12'),
      birthTime: '09:00',
    })

    const useCase = new UpdateMeUseCase()
    await expect(
      useCase.execute(USER_ID, { birthTime: '09:00' }),
    ).resolves.toMatchObject({ birthTime: '09:00' })

    expect(getUniqueSpy).toHaveBeenCalledOnce()
    expect(updateSpy).toHaveBeenCalledOnce()
    expect(deleteNatalSpy).not.toHaveBeenCalled()
  })

  it('Given a user with birthDate already set, when birthDate is cleared (null), should invalidate the natal story (the described date no longer exists)', async () => {
    getUniqueSpy.mockResolvedValueOnce({
      ...baseUserRow,
      birthDate: new Date('1990-04-12'),
    })
    updateSpy.mockResolvedValueOnce({
      ...baseUserRow,
      birthDate: null,
    })

    const useCase = new UpdateMeUseCase()
    await expect(
      useCase.execute(USER_ID, { birthDate: null }),
    ).resolves.toMatchObject({ birthDate: null })

    expect(updateSpy).toHaveBeenCalledOnce()
    expect(deleteNatalSpy).toHaveBeenCalledOnce()
  })
})

describe('[UpdateMeUseCase] trial-derived isPremium', () => {
  beforeEach(() => {
    getUniqueSpy.mockReset()
    updateSpy.mockReset()
    regenerateSpy.mockClear()
    dispatchNatalStorySpy.mockClear()
    deleteNatalSpy.mockClear()
  })

  it('Given isPremium false and an active trial, should report isPremium: true and surface trialEndsAt', async () => {
    const trialEndsAt = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000)
    updateSpy.mockResolvedValueOnce({ ...baseUserRow, isPremium: false, trialEndsAt })

    const result = await new UpdateMeUseCase().execute(USER_ID, { language: 'es' })

    expect(result.isPremium).toBe(true)
    expect(result.trialEndsAt).toBe(trialEndsAt.toISOString())
  })

  it('Given isPremium false and an expired trial, should report isPremium: false', async () => {
    const trialEndsAt = new Date(Date.now() - 24 * 60 * 60 * 1000)
    updateSpy.mockResolvedValueOnce({ ...baseUserRow, isPremium: false, trialEndsAt })

    const result = await new UpdateMeUseCase().execute(USER_ID, { language: 'es' })

    expect(result.isPremium).toBe(false)
  })

  it('Given resurfacingEnabled false, should persist it and round-trip it on the profile', async () => {
    updateSpy.mockResolvedValueOnce({ ...baseUserRow, resurfacingEnabled: false })

    const result = await new UpdateMeUseCase().execute(USER_ID, {
      resurfacingEnabled: false,
    })

    expect(updateSpy).toHaveBeenCalledWith({
      where: { id: USER_ID },
      data: { resurfacingEnabled: false },
    })
    expect(result.resurfacingEnabled).toBe(false)
  })

  it('Given astrologyEnabled false, should persist it and round-trip it on the profile', async () => {
    updateSpy.mockResolvedValueOnce({ ...baseUserRow, astrologyEnabled: false })

    const result = await new UpdateMeUseCase().execute(USER_ID, {
      astrologyEnabled: false,
    })

    expect(updateSpy).toHaveBeenCalledWith({
      where: { id: USER_ID },
      data: { astrologyEnabled: false },
    })
    expect(result.astrologyEnabled).toBe(false)
  })

  it('Given no astrologyEnabled input, should default the echoed effective value to false', async () => {
    updateSpy.mockResolvedValueOnce({ ...baseUserRow })

    const result = await new UpdateMeUseCase().execute(USER_ID, { language: 'es' })

    expect(result.astrologyEnabled).toBe(false)
  })



  it('Given reflectionLens: cbt, should persist it and echo it in the encoded response', async () => {
    updateSpy.mockResolvedValueOnce({ ...baseUserRow, reflectionLens: 'cbt' })

    const result = await new UpdateMeUseCase().execute(USER_ID, {
      reflectionLens: 'cbt',
    })

    expect(updateSpy).toHaveBeenCalledWith({
      where: { id: USER_ID },
      data: { reflectionLens: 'cbt' },
    })
    expect(result.reflectionLens).toBe('cbt')
  })

  it('Given reflectionLens: jungian, should reject and never call update', async () => {
    await expect(
      new UpdateMeUseCase().execute(USER_ID, {
        // @ts-expect-error — deliberately outside the sanctioned union
        reflectionLens: 'jungian',
      }),
    ).rejects.toThrow()

    expect(updateSpy).not.toHaveBeenCalled()
  })

  it('Given no reflectionLens in the PATCH body, should leave it out of the update data', async () => {
    updateSpy.mockResolvedValueOnce({ ...baseUserRow })

    await new UpdateMeUseCase().execute(USER_ID, { language: 'es' })

    const call = updateSpy.mock.calls[0]?.[0] as { data: Record<string, unknown> }
    expect('reflectionLens' in call.data).toBe(false)
  })
})

describe('[UpdateMeUseCase] positions are stored on the 0.03 grid', () => {
  beforeEach(() => {
    getUniqueSpy.mockReset().mockResolvedValue({ ...baseUserRow })
    updateSpy.mockReset().mockResolvedValue({ ...baseUserRow })
    regenerateSpy.mockClear()
  })

  const storedData = (): Record<string, unknown> =>
    (updateSpy.mock.calls[0]?.[0] as { data: Record<string, unknown> }).data

  it('Given a precise Barcelona location from an older client, should store the grid point', async () => {
    await new UpdateMeUseCase().execute(USER_ID, {
      locationLabel: 'Barcelona',
      locationLat: 41.387412,
      locationLng: 2.168612,
    })

    expect(storedData()).toMatchObject({ locationLat: 41.4, locationLng: 2.16 })
  })

  it('Given a position at 60N, should store it on the same grid', async () => {
    await new UpdateMeUseCase().execute(USER_ID, { locationLat: 60.1699, locationLng: 24.9384 })

    expect(storedData()).toMatchObject({ locationLat: 60.18, locationLng: 24.93 })
  })

  it('Given a location already on the grid, should store it unchanged', async () => {
    await new UpdateMeUseCase().execute(USER_ID, { locationLat: 41.4, locationLng: 2.16 })

    expect(storedData()).toMatchObject({ locationLat: 41.4, locationLng: 2.16 })
  })

  it('Given a cleared location, should store nulls', async () => {
    await new UpdateMeUseCase().execute(USER_ID, { locationLat: null, locationLng: null })

    expect(storedData()).toMatchObject({ locationLat: null, locationLng: null })
  })

  it('Given a first birth place with full-precision coordinates, should store the grid point and chart from it', async () => {
    await new UpdateMeUseCase().execute(USER_ID, {
      birthPlace: 'Barcelona, Spain',
      birthPlaceLat: 41.387412,
      birthPlaceLng: 2.168612,
    })

    expect(storedData()).toMatchObject({ birthPlaceLat: 41.4, birthPlaceLng: 2.16 })
  })
})
