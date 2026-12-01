import { getPersistedLanguage } from '../language/language-storage'
import { pickLocale } from '../language/pick-locale'
import { deviceTimeZone } from '../tides/hooks/daily-sky-note.lib'
import { buildWidgetPayload } from './build-widget-payload'
import type { WidgetPayload } from './payload.types'
import { readWidgetPayload, writeWidgetPayload } from './widget-payload-store'

export const ensureWidgetPayload = async (): Promise<WidgetPayload | null> => {
  const existing = await readWidgetPayload()
  if (existing) return existing

  const locale = (await getPersistedLanguage()) ?? pickLocale()

  const payload = await buildWidgetPayload({
    now: new Date(),
    timeZone: deviceTimeZone(),
    locale,
    today: null,
    astrologyEnabled: false,
  })
  if (!payload) return null

  await writeWidgetPayload(payload)
  return payload
}
