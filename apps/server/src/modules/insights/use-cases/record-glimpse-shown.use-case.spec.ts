import { describe, it, expect, vi, beforeEach } from 'vitest'

const glimpseGetOneMock = vi.fn()
const glimpseCreateMock = vi.fn<(args: unknown) => Promise<unknown>>(async () => ({}))
const glimpseUpdateMock = vi.fn<(args: unknown) => Promise<unknown>>(async () => ({}))
const glimpseEnabledMock = vi.fn(() => true)

vi.mock('../repositories/glimpse-event.repository', () => ({
  GlimpseEventRepository: class {
    getOne = glimpseGetOneMock
    create = glimpseCreateMock
    update = glimpseUpdateMock
  },
}))

vi.mock('../../../services/tides-plus/config', async () => {
  const actual = await vi.importActual<
    typeof import('../../../services/tides-plus/config')
  >('../../../services/tides-plus/config')
  return {
    ...actual,
    tidesPlusConfig: { glimpseEnabled: glimpseEnabledMock },
  }
})

const { RecordGlimpseShownUseCase } = await import('./record-glimpse-shown.use-case')

const shownItems = [
  {
    eventKey: 'transit-aspect-mars-moon-conjunction',
    templateId: 'transit-aspect-mars-moon-conjunction',
    phase: 'applying',
  },
]

describe('[RecordGlimpseShownUseCase]', () => {
  beforeEach(() => {
    glimpseGetOneMock.mockReset()
    glimpseCreateMock.mockReset().mockResolvedValue({})
    glimpseUpdateMock.mockReset().mockResolvedValue({})
    glimpseEnabledMock.mockReturnValue(true)
  })

  it('Given the flag is OFF, should record nothing', async () => {
    glimpseEnabledMock.mockReturnValue(false)

    await new RecordGlimpseShownUseCase().execute('user-1', 'horoscope', shownItems)

    expect(glimpseGetOneMock).not.toHaveBeenCalled()
    expect(glimpseCreateMock).not.toHaveBeenCalled()
    expect(glimpseUpdateMock).not.toHaveBeenCalled()
  })

  it('Given no items (old client), should create a bare row exactly as before', async () => {
    await new RecordGlimpseShownUseCase().execute('user-1', 'horoscope')

    expect(glimpseGetOneMock).not.toHaveBeenCalled()
    expect(glimpseUpdateMock).not.toHaveBeenCalled()
    expect(glimpseCreateMock).toHaveBeenCalledTimes(1)
    const createArgs = glimpseCreateMock.mock.calls[0]?.[0] as {
      data: Record<string, unknown>
    }
    expect(createArgs.data['surface']).toBe('horoscope')
    expect(createArgs.data['shownItemsJson']).toBeUndefined()
  })

  it('Given items and a provisional evaluate-time row inside the cooldown window, should attach the tuples to that row instead of creating a second one', async () => {
    glimpseGetOneMock.mockResolvedValue({
      id: 'provisional-1',
      surface: 'horoscope',
      shownAt: new Date(),
      shownItemsJson: null,
    })

    await new RecordGlimpseShownUseCase().execute('user-1', 'horoscope', shownItems)

    expect(glimpseCreateMock).not.toHaveBeenCalled()
    expect(glimpseUpdateMock).toHaveBeenCalledTimes(1)
    const updateArgs = glimpseUpdateMock.mock.calls[0]?.[0] as {
      where: { id: string }
      data: { shownItemsJson: unknown }
    }
    expect(updateArgs.where.id).toBe('provisional-1')
    expect(updateArgs.data.shownItemsJson).toEqual(shownItems)
  })

  it('Given items but no provisional row in the window, should create a row carrying the tuples', async () => {
    glimpseGetOneMock.mockResolvedValue(null)

    await new RecordGlimpseShownUseCase().execute('user-1', 'horoscope', shownItems)

    expect(glimpseUpdateMock).not.toHaveBeenCalled()
    expect(glimpseCreateMock).toHaveBeenCalledTimes(1)
    const createArgs = glimpseCreateMock.mock.calls[0]?.[0] as {
      data: { surface: string; shownItemsJson: unknown }
    }
    expect(createArgs.data.surface).toBe('horoscope')
    expect(createArgs.data.shownItemsJson).toEqual(shownItems)
  })

  it('Given the latest window row already carries tuples (double record), should create a new row rather than overwrite the earlier reading', async () => {
    glimpseGetOneMock.mockResolvedValue({
      id: 'already-recorded',
      surface: 'horoscope',
      shownAt: new Date(),
      shownItemsJson: shownItems,
    })

    await new RecordGlimpseShownUseCase().execute('user-1', 'horoscope', shownItems)

    expect(glimpseUpdateMock).not.toHaveBeenCalled()
    expect(glimpseCreateMock).toHaveBeenCalledTimes(1)
  })

  it('Given an empty items array, should behave like an old client (bare row)', async () => {
    await new RecordGlimpseShownUseCase().execute('user-1', 'horoscope', [])

    expect(glimpseGetOneMock).not.toHaveBeenCalled()
    expect(glimpseCreateMock).toHaveBeenCalledTimes(1)
    const createArgs = glimpseCreateMock.mock.calls[0]?.[0] as {
      data: Record<string, unknown>
    }
    expect(createArgs.data['shownItemsJson']).toBeUndefined()
  })
})
