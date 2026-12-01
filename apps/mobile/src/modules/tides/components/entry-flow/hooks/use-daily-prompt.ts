import { useEffect, useState } from 'react'
import { daylightTrend } from '@tides/astro'
import { type TranslationKey } from '@tides/translations'
import { useAuth } from '../../../../../core/services/auth'
import { promptHistoryCache } from '../../../../../core/services/cache'
import { useTranslate } from '../../../../language'
import { readAnchorSession } from '../../../lib/anchor-session'
import {
  localCalendarDayKey,
  promptSaltOf,
  rememberShownPrompt,
  selectDailyPrompt,
  type ShownPrompt,
} from '../../../lib/select-daily-prompt'

const FALLBACK_PLACEHOLDER_KEY: TranslationKey = 'entry.note.placeholder'

type UseDailyPromptArgs = {
  visible: boolean
  moodSlot: number | null
}

type PromptVisit = {
  visible: boolean
  key: TranslationKey
  shown: ShownPrompt | null
}

const HIDDEN_VISIT: PromptVisit = { visible: false, key: FALLBACK_PLACEHOLDER_KEY, shown: null }

const latitudeFor = (profileLatitude: number | null): number | null => {
  const { read } = readAnchorSession()
  if (read?.status === 'live') return read.latitude
  return profileLatitude
}

const chooseVisit = (
  userId: string | null,
  profileLatitude: number | null,
  moodSlot: number | null,
): PromptVisit => {
  if (userId === null) return { visible: true, key: FALLBACK_PLACEHOLDER_KEY, shown: null }
  const now = new Date()
  const localDayKey = localCalendarDayKey(now)
  const latitude = latitudeFor(profileLatitude)
  const prompt = selectDailyPrompt({
    userSalt: promptSaltOf(userId),
    localDayKey,
    moodSlot,
    weather: null,
    daylightTrend: latitude !== null && Number.isFinite(latitude) ? daylightTrend(now, latitude) : null,
    history: promptHistoryCache.read()?.shown ?? [],
  })
  if (prompt === null) return { visible: true, key: FALLBACK_PLACEHOLDER_KEY, shown: null }
  return { visible: true, key: prompt.key, shown: { dayKey: localDayKey, promptId: prompt.id } }
}

/**
 * The prompt is chosen in the render that first shows the note field and then held, so a
 * late fix or a weather read can never swap the words under the reader. No pre-save
 * weather reading exists on the client, so the rain prompts stay unreachable here.
 */
export const useDailyPrompt = ({ visible, moodSlot }: UseDailyPromptArgs): string => {
  const t = useTranslate()
  const { user } = useAuth()
  const [visit, setVisit] = useState<PromptVisit>(HIDDEN_VISIT)

  const currentVisit =
    visible === visit.visible
      ? visit
      : visible
        ? chooseVisit(user?.id ?? null, user?.locationLat ?? null, moodSlot)
        : HIDDEN_VISIT
  if (currentVisit !== visit) setVisit(currentVisit)

  useEffect(() => {
    const shown = visit.shown
    if (shown === null || !promptHistoryCache.isHydrated()) return
    const history = promptHistoryCache.read()?.shown ?? []
    promptHistoryCache.write({ shown: rememberShownPrompt(history, shown) })
  }, [visit.shown])

  return t(currentVisit.key)
}
