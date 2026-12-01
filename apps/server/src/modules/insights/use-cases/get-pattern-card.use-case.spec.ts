import { describe, it, expect, vi, beforeEach } from 'vitest'
import { FormatRegistry } from '@sinclair/typebox'
import type { InsightItem as PrismaInsightItem } from '@prisma/client'
import { dictionaries } from '@tides/translations'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))

const getUniqueMock = vi.fn()
const getOneMock = vi.fn()
const getManyMock = vi.fn()
const getPatternCopyMock = vi.fn()

vi.mock('../../auth/repositories/user.repository', () => ({
  UserRepository: class {
    getUnique = getUniqueMock
  },
}))

vi.mock('../repositories/insight-item.repository', () => ({
  InsightItemRepository: class {
    getOne = getOneMock
    getMany = getManyMock
  },
}))

vi.mock('@tides/patterns', async () => {
  const actual = await vi.importActual<typeof import('@tides/patterns')>('@tides/patterns')
  return {
    ...actual,
    getPatternCopy: getPatternCopyMock,
  }
})

const { GetPatternCardUseCase } = await import('./get-pattern-card.use-case')

const baseRow = (overrides: Partial<PrismaInsightItem> = {}): PrismaInsightItem => ({
  id: 'row-1',
  userId: 'user-1',
  moodEntryId: null,
  cadence: 'pattern',
  source: 'canned',
  locale: 'en',
  title: 'stale EN title',
  body: 'stale EN body',
  contextJson: {
    schemaKind: 'pattern-audit',
    manifestVersion: 1,
    rho: 0.42,
    p: 0.01,
    q: 0.02,
    n: 70,
    windowDays: 120,
    halfSplit: { a: 0.4, b: 0.44 },
    coverage: 0.8,
    templateId: 'pattern-warmth',
    variable: 'temperatureC',
    direction: 'higher',
    lagFrame: 'same-day',
    requiredTier: 'core',
    eventKey: 'temperatureC:higher:same-day',
  },
  readingJson: null,
  weeklyWindowKey: 'p1',
  civilDayKey: null,
  templateId: null,
  createdAt: new Date(),
  ...overrides,
})

const markerRow = (
  activeEventKey: string | null,
  createdAt: Date = new Date(),
): PrismaInsightItem =>
  baseRow({
    id: 'marker-1',
    cadence: 'pattern-eval',
    title: '',
    body: '',
    contextJson: { schemaKind: 'pattern-eval', activeEventKey, activeTemplateId: null },
    createdAt,
  })

const rowFor = (eventKey: string, requiredTier: 'core' | 'premium' | 'astro' = 'core'): PrismaInsightItem => {
  const row = baseRow()
  return baseRow({
    id: eventKey,
    contextJson: { ...(row.contextJson as Record<string, unknown>), eventKey, requiredTier },
  })
}

const markerFor = (activeEventKeys: (string | number)[]): PrismaInsightItem =>
  baseRow({
    ...markerRow(typeof activeEventKeys[0] === 'string' ? activeEventKeys[0] : null),
    contextJson: {
      activeEventKey: typeof activeEventKeys[0] === 'string' ? activeEventKeys[0] : null,
      activeEventKeys,
    },
  })

const completeAstrologyUser = {
  language: 'en',
  isPremium: true,
  astrologyEnabled: true,
  birthDate: new Date('1990-01-01T00:00:00.000Z'),
  birthTime: '12:00',
  birthPlace: 'Barcelona, Spain',
  birthPlaceLat: 41.38,
  birthPlaceLng: 2.17,
}

describe('[GetPatternCardUseCase]', () => {
  beforeEach(() => {
    getUniqueMock.mockReset()
    getOneMock.mockReset()
    getManyMock.mockReset()
    getPatternCopyMock.mockReset()
  })

  it('Given no evaluation marker exists, should return null', async () => {
    getUniqueMock.mockResolvedValue({ language: 'en', isPremium: false })
    getOneMock.mockResolvedValue(null)

    const result = await new GetPatternCardUseCase().execute('user-1', 'en')

    expect(result).toBeNull()
    expect(getManyMock).not.toHaveBeenCalled()
  })

  it('Given the latest marker confirms six keys, should return only five distinct current cards', async () => {
    getUniqueMock.mockResolvedValue(completeAstrologyUser)
    getOneMock.mockResolvedValue(markerFor(['one', 'two', 'three', 'four', 'five', 'six', 'one', 7]))
    getManyMock.mockResolvedValue(['one', 'two', 'three', 'four', 'five', 'six'].map((key) => rowFor(key)))
    getPatternCopyMock.mockReturnValue({ title: 'T', body: 'B' })

    const cards = await new GetPatternCardUseCase().executeMany('user-1', 'en')

    expect(cards.map((card) => card.id)).toEqual(['one', 'two', 'three', 'four', 'five'])
  })

  it('Given the latest evaluation retires all survivors, should not resurface earlier stored rows', async () => {
    getUniqueMock.mockResolvedValue(completeAstrologyUser)
    getOneMock.mockResolvedValue(markerFor([]))
    getManyMock.mockResolvedValue([])

    expect(await new GetPatternCardUseCase().executeMany('user-1', 'en')).toEqual([])
    expect(getManyMock).not.toHaveBeenCalled()
  })

  it('Given an astro row becomes ineligible, should still return a confirmed core row to old and new clients', async () => {
    getUniqueMock.mockResolvedValue({ language: 'en', isPremium: false, astrologyEnabled: false })
    getOneMock.mockResolvedValue(markerFor(['astro', 'core']))
    getManyMock.mockResolvedValue([rowFor('astro', 'astro'), rowFor('core')])
    getPatternCopyMock.mockReturnValue({ title: 'T', body: 'B' })

    const useCase = new GetPatternCardUseCase()
    expect((await useCase.executeMany('user-1', 'en')).map((card) => card.id)).toEqual(['core'])
    expect((await useCase.execute('user-1', 'en'))?.id).toBe('core')
  })

  it('re-resolves each confirmed card in the requested locale and skips a row without usable copy', async () => {
    getUniqueMock.mockResolvedValue(completeAstrologyUser)
    getOneMock.mockResolvedValue(markerFor(['one', 'missing', 'three']))
    getManyMock.mockResolvedValue([rowFor('one'), rowFor('missing'), rowFor('three')])
    getPatternCopyMock.mockImplementation((verdict: { eventKey: string }, locale: string) =>
      verdict.eventKey === 'missing' ? undefined : {
        title: `T-${locale}`,
        body: `${verdict.eventKey}-${locale}`,
      },
    )

    const cards = await new GetPatternCardUseCase().executeMany('user-1', 'pt-BR')

    expect(cards.map((card) => card.body)).toEqual(['one-pt-br', 'three-pt-br'])
  })

  it('Given a fresh marker, should query only pattern rows within the 35-day window', async () => {
    getUniqueMock.mockResolvedValue(completeAstrologyUser)
    getOneMock.mockResolvedValue(markerFor(['old']))
    getManyMock.mockResolvedValue([])

    expect(await new GetPatternCardUseCase().executeMany('user-1', 'en')).toEqual([])

    const cutoff = getManyMock.mock.calls[0]?.[0].where.createdAt.gte as Date
    expect(cutoff).toBeInstanceOf(Date)
    expect(cutoff.getTime()).toBeGreaterThan(Date.now() - 36 * 24 * 60 * 60 * 1000)
  })

  it('Given the marker has a null activeEventKey (silence/retirement), should return null', async () => {
    getUniqueMock.mockResolvedValue({ language: 'en', isPremium: false })
    getOneMock.mockResolvedValue(markerRow(null))

    const result = await new GetPatternCardUseCase().execute('user-1', 'en')

    expect(result).toBeNull()
    expect(getManyMock).not.toHaveBeenCalled()
  })

  it('Given a marker with no matching pattern row among recent candidates, should return null', async () => {
    getUniqueMock.mockResolvedValue({ language: 'en', isPremium: false })
    getOneMock.mockResolvedValue(markerRow('temperatureC:higher:same-day'))
    getManyMock.mockResolvedValue([])

    const result = await new GetPatternCardUseCase().execute('user-1', 'en')

    expect(result).toBeNull()
  })

  it('Given a legacy Catalan request, should re-resolve Spanish copy rather than serve the stored language', async () => {
    getUniqueMock.mockResolvedValue(completeAstrologyUser)
    getOneMock.mockResolvedValue(markerRow('temperatureC:higher:same-day'))
    getManyMock.mockResolvedValue([baseRow()])
    getPatternCopyMock.mockImplementation((_verdict: unknown, locale: string) => ({
      title: `T-${locale}`,
      body: `B-${locale}`,
    }))

    const result = await new GetPatternCardUseCase().execute('user-1', 'ca')

    expect(result?.title).toBe('T-es')
    expect(result?.body).toBe('B-es')
  })

  it('Given a pattern-moon-sign row, should interpolate ${sign} with the localized sign name for the requested locale', async () => {
    getUniqueMock.mockResolvedValue(completeAstrologyUser)
    getOneMock.mockResolvedValue(markerRow('moon-sign:higher:same-day'))
    getManyMock.mockResolvedValue([
      baseRow({
        contextJson: {
          schemaKind: 'pattern-audit',
          manifestVersion: 1,
          epsilonSq: 0.12,
          p: 0.01,
          q: 0.02,
          n: 70,
          windowDays: 120,
          halfSplit: { a: 0.12, b: 0.13 },
          coverage: 0.8,
          templateId: 'pattern-moon-sign',
          variable: 'moon-sign',
          direction: 'higher',
          lagFrame: 'same-day',
          requiredTier: 'astro',
          eventKey: 'moon-sign:higher:same-day',
          detail: 'Aries',
        },
      }),
    ])
    getPatternCopyMock.mockReturnValue({
      title: 'Something under ${sign}',
      body: 'Days may lean heavier under ${sign}.',
    })

    const result = await new GetPatternCardUseCase().execute('user-1', 'es')
    const localizedAries = dictionaries.es['astro.sign.aries']

    expect(localizedAries).toBe('Aries')
    expect(result?.title).toBe(`Something under ${localizedAries}`)
    expect(result?.body).toBe(`Days may lean heavier under ${localizedAries}.`)
  })

  it('Given a pattern-moon-sign row with no detail in contextJson, should return null rather than leak an uninterpolated placeholder', async () => {
    getUniqueMock.mockResolvedValue({ language: 'en', isPremium: true })
    getOneMock.mockResolvedValue(markerRow('moon-sign:higher:same-day'))
    getManyMock.mockResolvedValue([
      baseRow({
        contextJson: {
          schemaKind: 'pattern-audit',
          manifestVersion: 1,
          epsilonSq: 0.12,
          p: 0.01,
          q: 0.02,
          n: 70,
          windowDays: 120,
          halfSplit: { a: 0.12, b: 0.13 },
          coverage: 0.8,
          templateId: 'pattern-moon-sign',
          variable: 'moon-sign',
          direction: 'higher',
          lagFrame: 'same-day',
          requiredTier: 'astro',
          eventKey: 'moon-sign:higher:same-day',
        },
      }),
    ])
    getPatternCopyMock.mockReturnValue({
      title: 'Something under ${sign}',
      body: 'Days may lean heavier under ${sign}.',
    })

    const result = await new GetPatternCardUseCase().execute('user-1', 'es')

    expect(result).toBeNull()
  })

  it('Given a premium-family row (requiredTier !== core) and a non-premium requester, should append nothing', async () => {
    getUniqueMock.mockResolvedValue({ language: 'en', isPremium: false })
    getOneMock.mockResolvedValue(markerRow('moon-sign:higher:same-day'))
    getManyMock.mockResolvedValue([
      baseRow({
        contextJson: {
          schemaKind: 'pattern-audit',
          manifestVersion: 1,
          templateId: 'pattern-moon-sign',
          variable: 'moon-sign',
          direction: 'higher',
          lagFrame: 'same-day',
          requiredTier: 'astro',
          eventKey: 'moon-sign:higher:same-day',
          p: 0.01,
          q: 0.02,
          n: 70,
          windowDays: 120,
          halfSplit: { a: 0.4, b: 0.44 },
          coverage: 0.8,
        },
      }),
    ])

    const result = await new GetPatternCardUseCase().execute('user-1', 'en')

    expect(result).toBeNull()
    expect(getPatternCopyMock).not.toHaveBeenCalled()
  })

  it('Given a premium-family row and isPremium false with an active trial, should treat the trialing user as premium and append copy', async () => {
    getUniqueMock.mockResolvedValue({
      language: 'en',
      isPremium: false,
      trialEndsAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    })
    getOneMock.mockResolvedValue(markerRow('temperatureC:higher:same-day'))
    getManyMock.mockResolvedValue([baseRow()])
    getPatternCopyMock.mockReturnValue({ title: 'T', body: 'B' })

    const result = await new GetPatternCardUseCase().execute('user-1', 'en')

    expect(result).not.toBeNull()
    expect(getPatternCopyMock).toHaveBeenCalled()
  })

  it('Given a premium-family row and isPremium false with an expired trial, should append nothing', async () => {
    getUniqueMock.mockResolvedValue({
      language: 'en',
      isPremium: false,
      trialEndsAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    })
    getOneMock.mockResolvedValue(
      markerRow('moon-sign:higher:same-day'),
    )
    getManyMock.mockResolvedValue([
      baseRow({
        contextJson: {
          schemaKind: 'pattern-audit',
          manifestVersion: 1,
          templateId: 'pattern-moon-sign',
          variable: 'moon-sign',
          direction: 'higher',
          lagFrame: 'same-day',
          requiredTier: 'astro',
          eventKey: 'moon-sign:higher:same-day',
          p: 0.01,
          q: 0.02,
          n: 70,
          windowDays: 120,
          halfSplit: { a: 0.4, b: 0.44 },
          coverage: 0.8,
        },
      }),
    ])

    const result = await new GetPatternCardUseCase().execute('user-1', 'en')

    expect(result).toBeNull()
    expect(getPatternCopyMock).not.toHaveBeenCalled()
  })

  it('Given the astrology layer is off and the active pattern is astro-tier, should withhold the card without resolving copy', async () => {
    getUniqueMock.mockResolvedValue({ language: 'en', isPremium: true, astrologyEnabled: false })
    getOneMock.mockResolvedValue(markerRow('moon-sign:higher:same-day'))
    getManyMock.mockResolvedValue([
      baseRow({
        contextJson: {
          schemaKind: 'pattern-audit',
          manifestVersion: 1,
          epsilonSq: 0.12,
          p: 0.01,
          q: 0.02,
          n: 70,
          windowDays: 120,
          halfSplit: { a: 0.12, b: 0.13 },
          coverage: 0.8,
          templateId: 'pattern-moon-sign',
          variable: 'moon-sign',
          direction: 'higher',
          lagFrame: 'same-day',
          requiredTier: 'astro',
          eventKey: 'moon-sign:higher:same-day',
          detail: 'Aries',
        },
      }),
    ])
    getPatternCopyMock.mockReturnValue({
      title: 'Something under ${sign}',
      body: 'Days may lean heavier under ${sign}.',
    })

    const result = await new GetPatternCardUseCase().execute('user-1', 'en')

    expect(result).toBeNull()
    expect(getPatternCopyMock).not.toHaveBeenCalled()
  })

  it('Given the astrology layer is off and the active pattern is core-tier, should still serve the card', async () => {
    getUniqueMock.mockResolvedValue({ language: 'en', isPremium: false, astrologyEnabled: false })
    getOneMock.mockResolvedValue(markerRow('temperatureC:higher:same-day'))
    getManyMock.mockResolvedValue([baseRow()])
    getPatternCopyMock.mockReturnValue({ title: 'T', body: 'B' })

    const result = await new GetPatternCardUseCase().execute('user-1', 'en')

    expect(result).not.toBeNull()
  })

  it('Given the astrology layer is explicitly on, an astro-tier card should be served unchanged', async () => {
    getUniqueMock.mockResolvedValue(completeAstrologyUser)
    getOneMock.mockResolvedValue(markerRow('moon-sign:higher:same-day'))
    getManyMock.mockResolvedValue([
      baseRow({
        contextJson: {
          schemaKind: 'pattern-audit',
          manifestVersion: 1,
          epsilonSq: 0.12,
          p: 0.01,
          q: 0.02,
          n: 70,
          windowDays: 120,
          halfSplit: { a: 0.12, b: 0.13 },
          coverage: 0.8,
          templateId: 'pattern-moon-sign',
          variable: 'moon-sign',
          direction: 'higher',
          lagFrame: 'same-day',
          requiredTier: 'astro',
          eventKey: 'moon-sign:higher:same-day',
          detail: 'Aries',
        },
      }),
    ])
    getPatternCopyMock.mockReturnValue({
      title: 'Something under ${sign}',
      body: 'Days may lean heavier under ${sign}.',
    })

    const result = await new GetPatternCardUseCase().execute('user-1', 'en')

    expect(result?.title).toBe('Something under Aries')
  })

  it('Given copy cannot be resolved at the requested locale but the row was dispatched in that same locale, should fall back to the stored title/body', async () => {
    getUniqueMock.mockResolvedValue({ language: 'en', isPremium: true })
    getOneMock.mockResolvedValue(markerRow('temperatureC:higher:same-day'))
    getManyMock.mockResolvedValue([baseRow({ locale: 'en', title: 'Stored title', body: 'Stored body' })])
    getPatternCopyMock.mockReturnValue(undefined)

    const result = await new GetPatternCardUseCase().execute('user-1', 'en')

    expect(result?.title).toBe('Stored title')
    expect(result?.body).toBe('Stored body')
  })

  it('Given copy cannot be resolved at the requested locale and the row was dispatched in a different locale, should append nothing rather than leak the wrong language', async () => {
    getUniqueMock.mockResolvedValue({ language: 'en', isPremium: true })
    getOneMock.mockResolvedValue(markerRow('temperatureC:higher:same-day'))
    getManyMock.mockResolvedValue([baseRow({ locale: 'en' })])
    getPatternCopyMock.mockReturnValue(undefined)

    const result = await new GetPatternCardUseCase().execute('user-1', 'pt-br')

    expect(result).toBeNull()
  })

  it('Given the evaluation marker is older than the 35-day pattern cooldown, should withhold the card without touching the marker row', async () => {
    const staleCreatedAt = new Date(Date.now() - 36 * 24 * 60 * 60 * 1000)
    getUniqueMock.mockResolvedValue({ language: 'en', isPremium: true })
    getOneMock.mockResolvedValue(
      markerRow('temperatureC:higher:same-day', staleCreatedAt),
    )
    getManyMock.mockResolvedValue([baseRow()])
    getPatternCopyMock.mockReturnValue({ title: 'T', body: 'B' })

    const result = await new GetPatternCardUseCase().execute('user-1', 'en')

    expect(result).toBeNull()
    expect(getManyMock).not.toHaveBeenCalled()
  })

  it('Given the evaluation marker sits exactly at the 35-day boundary, should still withhold the card', async () => {
    const boundaryCreatedAt = new Date(Date.now() - 35 * 24 * 60 * 60 * 1000 - 1)
    getUniqueMock.mockResolvedValue({ language: 'en', isPremium: true })
    getOneMock.mockResolvedValue(
      markerRow('temperatureC:higher:same-day', boundaryCreatedAt),
    )
    getManyMock.mockResolvedValue([baseRow()])
    getPatternCopyMock.mockReturnValue({ title: 'T', body: 'B' })

    const result = await new GetPatternCardUseCase().execute('user-1', 'en')

    expect(result).toBeNull()
  })

  it('Given the evaluation marker is recent, should still serve the card', async () => {
    const freshCreatedAt = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
    getUniqueMock.mockResolvedValue({ language: 'en', isPremium: true })
    getOneMock.mockResolvedValue(
      markerRow('temperatureC:higher:same-day', freshCreatedAt),
    )
    getManyMock.mockResolvedValue([baseRow()])
    getPatternCopyMock.mockReturnValue({ title: 'T', body: 'B' })

    const result = await new GetPatternCardUseCase().execute('user-1', 'en')

    expect(result).not.toBeNull()
  })

  describe('capability gate', () => {
    const moonSignRow = (): PrismaInsightItem =>
      baseRow({
        contextJson: {
          schemaKind: 'pattern-audit',
          manifestVersion: 1,
          epsilonSq: 0.12,
          p: 0.01,
          q: 0.02,
          n: 70,
          windowDays: 120,
          halfSplit: { a: 0.12, b: 0.13 },
          coverage: 0.8,
          templateId: 'pattern-moon-sign',
          variable: 'moon-sign',
          direction: 'higher',
          lagFrame: 'same-day',
          requiredTier: 'astro',
          eventKey: 'moon-sign:higher:same-day',
          detail: 'Aries',
        },
      })

    it('Given an astro-tier card and a client that does not declare astrology, should withhold it even though the stored layer is on', async () => {
      getUniqueMock.mockResolvedValue(completeAstrologyUser)
      getOneMock.mockResolvedValue(markerRow('moon-sign:higher:same-day'))
      getManyMock.mockResolvedValue([moonSignRow()])
      getPatternCopyMock.mockReturnValue({ title: 'Under ${sign}', body: 'Days under ${sign}.' })

      const cards = await new GetPatternCardUseCase().executeMany('user-1', 'en', false)

      expect(cards).toEqual([])
    })

    it('Given an astro card and a core card, should serve only the core card to a client that does not declare astrology', async () => {
      getUniqueMock.mockResolvedValue(completeAstrologyUser)
      getOneMock.mockResolvedValue(markerFor(['moon-sign:higher:same-day', 'core']))
      getManyMock.mockResolvedValue([moonSignRow(), rowFor('core')])
      getPatternCopyMock.mockReturnValue({ title: 'T', body: 'B' })

      const cards = await new GetPatternCardUseCase().executeMany('user-1', 'en', false)

      expect(cards.map((card) => card.id)).toEqual(['core'])
    })

    it('Given the same rows, should serve a declaring client exactly what a client with no header gets', async () => {
      getUniqueMock.mockResolvedValue(completeAstrologyUser)
      getOneMock.mockResolvedValue(markerFor(['moon-sign:higher:same-day', 'core']))
      getManyMock.mockResolvedValue([moonSignRow(), rowFor('core')])
      getPatternCopyMock.mockReturnValue({ title: 'Under ${sign}', body: 'B' })

      const noHeader = await new GetPatternCardUseCase().executeMany('user-1', 'en')
      const declaring = await new GetPatternCardUseCase().executeMany('user-1', 'en', true)

      expect(declaring).toEqual(noHeader)
      expect(declaring).toHaveLength(2)
    })
  })
})
