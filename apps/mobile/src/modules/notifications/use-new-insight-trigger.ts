import { useEffect, useRef } from 'react'
import type { Models } from '@tides/models'
import { getNotifyPrefs, updateNotifyPrefs } from './notify-prefs'
import { presentNotificationNow } from './notify-presenter'
import type { TranslateFn } from '../language/use-translate'


type UseNewInsightTriggerInput = {
  insights: ReadonlyArray<Models.InsightItem>
  enabled: boolean
  astrologyEnabled: boolean
  t: TranslateFn
}

const SEEN_ID_LIMIT = 200

/**
 * The leaning is excluded from the trigger entirely — from the fresh
 * comparison and from the seeding merge alike, so it is never seen and can
 * never become fresh. It regenerates weekly and forever, it is a rotation
 * candidate with roughly an even chance of not being on screen the day the
 * notification lands, and what it says when the reader opens Tides is *this
 * may not hold*. Against a cap of two a week, that is the least confident
 * sentence the app says consuming half the budget in perpetuity.
 */
const isNotifiable = (insight: Models.InsightItem): boolean =>
  typeof insight.contextJson?.templateId !== 'string' ||
  !insight.contextJson.templateId.startsWith('leaning-')

export const useNewInsightTrigger = ({
  insights,
  enabled,
  astrologyEnabled,
  t,
}: UseNewInsightTriggerInput): void => {
  const seededRef = useRef(false)

  useEffect(() => {
    if (!enabled) return
    const notifiable = insights.filter(isNotifiable)
    if (notifiable.length === 0) {
      return
    }
    let cancelled = false

    void (async () => {
      const prefs = await getNotifyPrefs()
      const seen = new Set(prefs.seenInsightIds)
      const currentIds = notifiable.map((i) => i.id)

      if (!seededRef.current) {
        seededRef.current = true
        await updateNotifyPrefs((current) => {
          const merged = Array.from(new Set([...current.seenInsightIds, ...currentIds]))
          if (merged.length === current.seenInsightIds.length) return current
          return { ...current, seenInsightIds: merged.slice(-SEEN_ID_LIMIT) }
        })
        return
      }

      const fresh = currentIds.filter((id) => !seen.has(id))
      if (fresh.length === 0) return
      if (cancelled) return

      const title = t(
        astrologyEnabled ? 'notify.new-insight.title' : 'notify.new-insight.layerOff.title',
      )
      const body = t(
        astrologyEnabled ? 'notify.new-insight.body' : 'notify.new-insight.layerOff.body',
      )
      await presentNotificationNow('newInsight', title, body)

      await updateNotifyPrefs((current) => {
        const merged = Array.from(new Set([...current.seenInsightIds, ...currentIds]))
        return { ...current, seenInsightIds: merged.slice(-SEEN_ID_LIMIT) }
      })
    })()

    return () => {
      cancelled = true
    }
  }, [insights, enabled, astrologyEnabled, t])
}
