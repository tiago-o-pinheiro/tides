import { translate, type SupportedLocale } from '@tides/translations'

/**
 * Announced, never drawn. The unheld frame carries no text at all on screen —
 * the empty band is the invitation — but a screen reader still needs to be
 * told plainly that there is nothing there yet.
 */
export const buildTodayWidgetA11yLabel = (
  word: string | null,
  held: boolean,
  locale: SupportedLocale,
): string => {
  if (!held) return translate({ id: 'widget.today.a11y.unheld' }, locale)
  return word ?? translate({ id: 'widget.a11y.tap-hint' }, locale)
}
