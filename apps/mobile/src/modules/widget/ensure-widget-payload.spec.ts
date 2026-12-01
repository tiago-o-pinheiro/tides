import { beforeEach, describe, expect, it, vi } from 'vitest'
import { type SupportedLocale } from '@tides/translations'
import { WIDGET_PAYLOAD_VERSION, type WidgetPayload } from './payload.types'

const mocks = vi.hoisted(() => ({
  readWidgetPayload: vi.fn(),
  writeWidgetPayload: vi.fn(async () => {}),
  buildWidgetPayload: vi.fn(),
  pickLocale: vi.fn((): SupportedLocale => 'es'),
  getPersistedLanguage: vi.fn(async (): Promise<SupportedLocale | null> => null),
  deviceTimeZone: vi.fn(() => 'Europe/Madrid'),
}))

vi.mock('./widget-payload-store', () => ({
  readWidgetPayload: mocks.readWidgetPayload,
  writeWidgetPayload: mocks.writeWidgetPayload,
}))
vi.mock('./build-widget-payload', () => ({ buildWidgetPayload: mocks.buildWidgetPayload }))
vi.mock('../language/pick-locale', () => ({ pickLocale: mocks.pickLocale }))
vi.mock('../language/language-storage', () => ({
  getPersistedLanguage: mocks.getPersistedLanguage,
}))
vi.mock('../tides/hooks/daily-sky-note.lib', () => ({ deviceTimeZone: mocks.deviceTimeZone }))

const { ensureWidgetPayload } = await import('./ensure-widget-payload')

const EXISTING_PAYLOAD: WidgetPayload = {
  version: WIDGET_PAYLOAD_VERSION,
  locale: 'en',
  timeZone: 'UTC',
  days: [],
  today: null,
}

const BUILT_PAYLOAD: WidgetPayload = {
  version: WIDGET_PAYLOAD_VERSION,
  locale: 'es',
  timeZone: 'Europe/Madrid',
  days: [],
  today: null,
}

describe('[ensureWidgetPayload]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('Given a payload already exists, should return it without building or writing anything', async () => {
    mocks.readWidgetPayload.mockResolvedValueOnce(EXISTING_PAYLOAD)

    const result = await ensureWidgetPayload()

    expect(result).toBe(EXISTING_PAYLOAD)
    expect(mocks.buildWidgetPayload).not.toHaveBeenCalled()
    expect(mocks.writeWidgetPayload).not.toHaveBeenCalled()
  })

  it('Given no persisted language and no payload exists, should fall back to the device locale', async () => {
    mocks.readWidgetPayload.mockResolvedValueOnce(null)
    mocks.getPersistedLanguage.mockResolvedValueOnce(null)
    mocks.buildWidgetPayload.mockResolvedValueOnce(BUILT_PAYLOAD)

    const result = await ensureWidgetPayload()

    expect(mocks.buildWidgetPayload).toHaveBeenCalledWith(
      expect.objectContaining({ locale: 'es', astrologyEnabled: false, today: null }),
    )
    expect(mocks.writeWidgetPayload).toHaveBeenCalledWith(BUILT_PAYLOAD)
    expect(result).toBe(BUILT_PAYLOAD)
  })

  it('Given the user picked an in-app language different from the device locale, should build with the persisted language', async () => {
    mocks.readWidgetPayload.mockResolvedValueOnce(null)
    mocks.getPersistedLanguage.mockResolvedValueOnce('pt-br')
    mocks.buildWidgetPayload.mockResolvedValueOnce({ ...BUILT_PAYLOAD, locale: 'pt-br' })

    await ensureWidgetPayload()

    expect(mocks.buildWidgetPayload).toHaveBeenCalledWith(
      expect.objectContaining({ locale: 'pt-br' }),
    )
    expect(mocks.pickLocale).not.toHaveBeenCalled()
  })

  it('Given no payload exists and the build reports cancellation (null), should not write anything and return null', async () => {
    mocks.readWidgetPayload.mockResolvedValueOnce(null)
    mocks.buildWidgetPayload.mockResolvedValueOnce(null)

    const result = await ensureWidgetPayload()

    expect(mocks.writeWidgetPayload).not.toHaveBeenCalled()
    expect(result).toBeNull()
  })
})
