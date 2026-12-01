import { Models } from '@tides/models'
import { type SupportedLocale } from '@tides/translations'
import { apiClient } from '../../../core/services/auth'
import { getActiveLanguage } from '../../language/active-language'

export const JOURNEY_PAGE_SIZE = 15
export const DIARY_LANGUAGE_CHANGED = 'Diary language changed'

const diaryPage = (locale: SupportedLocale) =>
  `/mood-entries?limit=${JOURNEY_PAGE_SIZE}&withDiaryCards=true&withCaptureHour=true&locale=${encodeURIComponent(locale)}`

const fetchPage = async (url: string, locale: SupportedLocale): Promise<Models.MoodEntry[]> => {
  const rows = await apiClient.get<Models.MoodEntry[]>(url)
  if (getActiveLanguage() !== locale) throw new Error(DIARY_LANGUAGE_CHANGED)
  return rows
}

export const fetchJourneyFirstPage = (locale = getActiveLanguage()): Promise<Models.MoodEntry[]> =>
  fetchPage(diaryPage(locale), locale)

export const fetchJourneyPageAfter = (cursor: string, locale = getActiveLanguage()): Promise<Models.MoodEntry[]> =>
  fetchPage(`${diaryPage(locale)}&cursor=${encodeURIComponent(cursor)}`, locale)

export const fetchJourneyArchiveThrough = async (oldestId: string | null, locale: SupportedLocale) => {
  let page = await fetchJourneyFirstPage(locale)
  const entries = [...page]
  while (oldestId !== null && page.length === JOURNEY_PAGE_SIZE && !entries.some((entry) => entry.id === oldestId)) {
    const cursor = page.at(-1)!.id
    page = await fetchJourneyPageAfter(cursor, locale)
    if (page.some((entry) => entries.some((loaded) => loaded.id === entry.id))) break
    entries.push(...page)
  }
  return { entries, hasNextPage: page.length === JOURNEY_PAGE_SIZE }
}
