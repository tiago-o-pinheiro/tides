import { hasSkyWidgetInstance } from './has-sky-widget-instance'
import { hasTodayWidgetInstance } from './has-today-widget-instance'

/**
 * The gate the payload build is skipped behind. It has to be "any Tides
 * widget", not "the sky widget" — a user who placed only the Today widget
 * would otherwise never get a payload written at all.
 */
export const hasAnyWidgetInstance = async (): Promise<boolean> => {
  if (await hasSkyWidgetInstance()) return true
  return hasTodayWidgetInstance()
}
