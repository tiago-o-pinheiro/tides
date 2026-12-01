import { useEffect, useRef } from 'react'
import { Platform } from 'react-native'
import * as Sentry from '@sentry/react-native'
import { effectiveAstrologyEnabled, localDayKeyOf } from '@tides/astro'
import { Models } from '@tides/models'
import { type SupportedLocale } from '@tides/translations'
import {
  buildWidgetPayload,
  hasAnyWidgetInstance,
  moodIdxFromEntry,
  moodSlotFromEntry,
  readSouthernHemisphere,
  readWidgetPayload,
  requestSkyWidgetUpdate,
  requestTodayWidgetUpdate,
  writeWidgetPayload,
  type WidgetToday,
} from '../../../modules/widget'
import {
  deriveWidgetSyncKey,
  widgetSyncKeysMatch,
  type WidgetSyncKey,
} from '../../../modules/widget/derive-widget-sync-key'
import { deviceTimeZone } from '../../../modules/tides/hooks/daily-sky-note.lib'
import { useAppActive } from '../../../common/components/ambient-motion/hooks/use-app-active'
import { useAuth } from '../../services/auth'
import { useLanguageContext } from '../../../modules/language/language-context'
import { waitForAppInteractive } from '../wait-for-app-interactive'

const deriveTodayForWidget = (
  todayEntry: Models.MoodEntry | null,
  held: boolean,
  dayKey: string,
): WidgetToday => {
  if (!held || !todayEntry) return null
  const moodIdx = moodIdxFromEntry(todayEntry)
  if (moodIdx === null) return null
  const moodSlot = moodSlotFromEntry(todayEntry)
  return {
    dayKey,
    moodIdx,
    ...(moodSlot === null ? {} : { moodSlot }),
    intensity: todayEntry.intensity,
  }
}

type UseWidgetSyncArgs = {
  todayEntry: Models.MoodEntry | null
  held: boolean
}

type LatestSyncInputs = {
  language: SupportedLocale
  todayEntry: Models.MoodEntry | null
  held: boolean
  astrologyEnabled: boolean
}

export const useWidgetSync = ({ todayEntry, held }: UseWidgetSyncArgs): void => {
  const { language } = useLanguageContext()
  const { user } = useAuth()
  const astrologyEnabled = user ? effectiveAstrologyEnabled(user) : false
  const active = useAppActive()
  const today = deriveTodayForWidget(todayEntry, held, localDayKeyOf(new Date(), deviceTimeZone()))

  const latestRef = useRef<LatestSyncInputs>({ language, todayEntry, held, astrologyEnabled })
  useEffect(() => {
    latestRef.current = { language, todayEntry, held, astrologyEnabled }
  })

  const unmountedRef = useRef(false)
  useEffect(
    () => () => {
      unmountedRef.current = true
    },
    [],
  )

  const inFlightRef = useRef(false)
  const pendingRerunRef = useRef(false)

  useEffect(() => {
    if (Platform.OS !== 'android') return
    if (!active) return

    const shouldContinueBuild = (): boolean => !unmountedRef.current && !pendingRerunRef.current

    const performOnce = async (): Promise<void> => {
      if (!(await hasAnyWidgetInstance())) return
      if (unmountedRef.current) return

      const current = latestRef.current
      const now = new Date()
      const timeZone = deviceTimeZone()
      const dayKey = localDayKeyOf(now, timeZone)
      const capturedDayKey = current.todayEntry
        ? localDayKeyOf(new Date(current.todayEntry.capturedAt), timeZone)
        : null
      const heldForExecutionDay = current.held && capturedDayKey === dayKey
      const currentToday = deriveTodayForWidget(current.todayEntry, heldForExecutionDay, dayKey)

      const [southernRaw, stored] = await Promise.all([
        readSouthernHemisphere(),
        readWidgetPayload(),
      ])

      const candidateKey: WidgetSyncKey = {
        dayKey,
        locale: current.language,
        timeZone,
        todayDayKey: currentToday?.dayKey ?? null,
        todayMoodIdx: currentToday?.moodIdx ?? null,
        todayMoodSlot: currentToday?.moodSlot ?? null,
        todayIntensity: currentToday?.intensity ?? null,
        southern: southernRaw ?? null,
      }

      if (widgetSyncKeysMatch(candidateKey, deriveWidgetSyncKey(stored))) return

      await waitForAppInteractive()
      if (unmountedRef.current) return

      const payload = await buildWidgetPayload({
        now,
        timeZone,
        locale: current.language,
        today: currentToday,
        shouldContinue: shouldContinueBuild,
        astrologyEnabled: current.astrologyEnabled,
      })
      if (payload === null) return
      if (unmountedRef.current) return

      await writeWidgetPayload(payload)
      if (unmountedRef.current) return

      await requestSkyWidgetUpdate()
      await requestTodayWidgetUpdate()
    }

    const sync = async (): Promise<void> => {
      if (inFlightRef.current) {
        pendingRerunRef.current = true
        return
      }
      inFlightRef.current = true
      try {
        await performOnce()
      } catch (error) {
        Sentry.captureException(error instanceof Error ? error : new Error(String(error)), {
          tags: { operation: 'widget-sync' },
        })
      } finally {
        inFlightRef.current = false
        if (pendingRerunRef.current && !unmountedRef.current) {
          pendingRerunRef.current = false
          void sync()
        }
      }
    }

    void sync()
  }, [active, language, today?.dayKey, today?.moodIdx, today?.intensity, astrologyEnabled])
}
