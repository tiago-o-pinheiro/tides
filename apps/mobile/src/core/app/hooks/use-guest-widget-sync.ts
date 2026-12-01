import { useEffect, useRef } from 'react'
import { Platform } from 'react-native'
import * as Sentry from '@sentry/react-native'
import { localDayKeyOf } from '@tides/astro'
import { type SupportedLocale } from '@tides/translations'
import {
  buildWidgetPayload,
  clearWidgetPayload,
  hasAnyWidgetInstance,
  readSouthernHemisphere,
  readWidgetPayload,
  requestSkyWidgetUpdate,
  requestTodayWidgetUpdate,
  writeWidgetPayload,
} from '../../../modules/widget'
import {
  deriveWidgetSyncKey,
  widgetSyncKeysMatch,
  type WidgetSyncKey,
} from '../../../modules/widget/derive-widget-sync-key'
import { deviceTimeZone } from '../../../modules/tides/hooks/daily-sky-note.lib'
import { useAppActive } from '../../../common/components/ambient-motion/hooks/use-app-active'
import { useLanguageContext } from '../../../modules/language/language-context'
import { waitForAppInteractive } from '../wait-for-app-interactive'

type LatestGuestSyncInputs = {
  language: SupportedLocale
  enabled: boolean
}

export const useGuestWidgetSync = (enabled: boolean): void => {
  const { language } = useLanguageContext()
  const active = useAppActive()

  const latestRef = useRef<LatestGuestSyncInputs>({ language, enabled })
  useEffect(() => {
    latestRef.current = { language, enabled }
  })

  const unmountedRef = useRef(false)
  useEffect(
    () => () => {
      unmountedRef.current = true
    },
    [],
  )

  const wasEnabledRef = useRef(enabled)
  const inFlightRef = useRef(false)
  const pendingRerunRef = useRef(false)

  useEffect(() => {
    if (Platform.OS !== 'android') return

    const wasEnabled = wasEnabledRef.current
    wasEnabledRef.current = enabled
    const justSignedOut = !wasEnabled && enabled

    if (!active || !enabled) return

    const stillWanted = (): boolean => !unmountedRef.current && latestRef.current.enabled
    const shouldContinueBuild = (): boolean => stillWanted() && !pendingRerunRef.current

    const performOnce = async (): Promise<void> => {
      if (justSignedOut) {
        await clearWidgetPayload()
        if (!stillWanted()) return
      }

      if (!(await hasAnyWidgetInstance())) return
      if (!stillWanted()) return

      const current = latestRef.current
      const now = new Date()
      const timeZone = deviceTimeZone()
      const dayKey = localDayKeyOf(now, timeZone)

      const [southernRaw, stored] = await Promise.all([
        readSouthernHemisphere(),
        readWidgetPayload(),
      ])
      if (!stillWanted()) return

      const candidateKey: WidgetSyncKey = {
        dayKey,
        locale: current.language,
        timeZone,
        todayDayKey: null,
        todayMoodIdx: null,
        todayMoodSlot: null,
        todayIntensity: null,
        southern: southernRaw ?? null,
      }

      if (widgetSyncKeysMatch(candidateKey, deriveWidgetSyncKey(stored))) return

      await waitForAppInteractive()
      if (!stillWanted()) return

      const payload = await buildWidgetPayload({
        now,
        timeZone,
        locale: current.language,
        today: null,
        shouldContinue: shouldContinueBuild,
        astrologyEnabled: false,
      })
      if (payload === null) return
      if (!stillWanted()) return

      await writeWidgetPayload(payload)
      if (!stillWanted()) return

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
          tags: { operation: 'widget-guest-sync' },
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
  }, [active, enabled, language])
}
