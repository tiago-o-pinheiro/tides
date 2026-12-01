import { type Models } from '@tides/models'
import { type SupportedLocale } from '@tides/translations'
import { apiClient } from '../../../../core/services/auth'

export const fetchGlimpse = (
  surface: Models.GlimpseSurface,
  locale: SupportedLocale,
): Promise<Models.GlimpseResult> =>
  apiClient.get<Models.GlimpseResult>('/insights/glimpse', {
    params: { surface, locale },
  })

type RecordGlimpseBody = {
  surface: Models.GlimpseSurface
  items?: Models.GlimpseShownItem[]
}

export const recordGlimpseShown = (
  surface: Models.GlimpseSurface,
  items?: Models.GlimpseShownItem[],
): Promise<void> =>
  apiClient.post<void, RecordGlimpseBody>('/insights/glimpse/shown', {
    surface,
    ...(items !== undefined && items.length > 0 ? { items } : {}),
  })
