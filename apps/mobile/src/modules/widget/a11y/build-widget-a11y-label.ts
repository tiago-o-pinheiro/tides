import { translate, type SupportedLocale } from '@tides/translations'
import type { WidgetContent } from '../resolve-widget-content'

/**
 * Announced, never drawn. The phase name and the illuminated fraction are the
 * two facts the glyph carries by shape alone; this is the only place either is
 * put into words.
 */
export const buildWidgetA11yLabel = (content: WidgetContent, locale: SupportedLocale): string => {
  if (content.text === null) return translate({ id: 'widget.a11y.tap-hint' }, locale)

  const { phaseName, whisper } = content.text
  if (phaseName === null) return whisper
  if (!content.moon.known) return `${phaseName}. ${whisper}`

  return translate(
    {
      id: 'widget.a11y.illuminated',
      replace: {
        phase: phaseName,
        percent: String(Math.round(content.moon.illumination * 100)),
        note: whisper,
      },
    },
    locale,
  )
}
