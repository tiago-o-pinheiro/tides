import { beforeEach, describe, expect, it, vi } from 'vitest'
import { type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({ get: vi.fn(), locale: 'es' as 'es' | 'en' | 'pt-br' }))
vi.mock('../../../core/services/auth', () => ({ apiClient: { get: mocks.get } }))
vi.mock('../../language/active-language', () => ({ getActiveLanguage: () => mocks.locale }))
import { fetchJourneyFirstPage, fetchJourneyPageAfter, JOURNEY_PAGE_SIZE } from './journey-pages'

beforeEach(() => { mocks.get.mockReset(); mocks.get.mockResolvedValue([]); mocks.locale = 'es' })

describe('[journey-pages]', () => {
  it('passes the selected language to the first and following archive requests', async () => {
    await fetchJourneyFirstPage()
    mocks.locale = 'pt-br'
    await fetchJourneyPageAfter('entry/1')
    expect(mocks.get).toHaveBeenNthCalledWith(1, `/mood-entries?limit=${JOURNEY_PAGE_SIZE}&withDiaryCards=true&withCaptureHour=true&locale=es`)
    expect(mocks.get).toHaveBeenNthCalledWith(2, `/mood-entries?limit=${JOURNEY_PAGE_SIZE}&withDiaryCards=true&withCaptureHour=true&locale=pt-br&cursor=entry%2F1`)
  })

  it('rejects an old-language response after a language switch before it can restore stale cached cards', async () => {
    let resolve!: (rows: Models.MoodEntry[]) => void
    mocks.get.mockReturnValue(new Promise<Models.MoodEntry[]>((done) => { resolve = done }))
    const pending = fetchJourneyFirstPage()
    mocks.locale = 'en'
    resolve([])
    await expect(pending).rejects.toThrow()
  })
})
