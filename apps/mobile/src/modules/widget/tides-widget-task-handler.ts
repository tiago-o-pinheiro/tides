import * as Sentry from '@sentry/react-native'
import { PixelRatio } from 'react-native'
import { registerWidgetTaskHandler, type WidgetTaskHandler } from 'react-native-android-widget'
import { renderSkyWidget } from './render-sky-widget'
import { renderSkyWidgetSafeFallback } from './render-sky-widget-safe-fallback'
import { renderTodayWidget } from './render-today-widget'
import { renderTodayWidgetSafeFallback } from './render-today-widget-safe-fallback'
import { SKY_WIDGET_NAME } from './sky-widget-config'
import { TODAY_WIDGET_NAME } from './today-widget-config'

type HandlerParams = Parameters<WidgetTaskHandler>[0]
type RenderWidget = HandlerParams['renderWidget']
type WidgetRenderer = {
  render: (params: HandlerParams) => Promise<Parameters<RenderWidget>[0]>
  safeFallback: () => Parameters<RenderWidget>[0]
  operation: string
}

const captureRenderFailure = (error: unknown, operation: string): void => {
  Sentry.captureException(error instanceof Error ? error : new Error(String(error)), {
    tags: { operation },
  })
}

const RENDERERS: Readonly<Record<string, WidgetRenderer>> = {
  [SKY_WIDGET_NAME]: {
    render: ({ widgetInfo }) => renderSkyWidget(widgetInfo, PixelRatio.getFontScale()),
    safeFallback: renderSkyWidgetSafeFallback,
    operation: 'sky-widget-render',
  },
  [TODAY_WIDGET_NAME]: {
    render: ({ widgetInfo }) => renderTodayWidget(widgetInfo),
    safeFallback: renderTodayWidgetSafeFallback,
    operation: 'today-widget-render',
  },
}

const renderSafeFallback = (renderWidget: RenderWidget, renderer: WidgetRenderer): void => {
  try {
    renderWidget(renderer.safeFallback())
  } catch (fallbackError) {
    captureRenderFailure(fallbackError, `${renderer.operation}-fallback`)
  }
}

/**
 * `registerWidgetTaskHandler` takes exactly one handler for the whole process,
 * so this is the only place either widget's tree is built for an OS-driven
 * update. Dispatching on `widgetName` is what keeps a Today-widget update from
 * silently drawing the sky tree.
 */
export const tidesWidgetTaskHandler: WidgetTaskHandler = async (params) => {
  if (params.widgetAction === 'WIDGET_DELETED') return

  const renderer = RENDERERS[params.widgetInfo.widgetName]
  if (renderer === undefined) {
    Sentry.captureMessage('Widget update for a name this app registers no renderer for', {
      level: 'warning',
      tags: {
        operation: 'widget-render-unknown-name',
        widgetName: params.widgetInfo.widgetName,
      },
    })
    return
  }

  try {
    params.renderWidget(await renderer.render(params))
  } catch (error) {
    captureRenderFailure(error, `${renderer.operation}-tree`)
    renderSafeFallback(params.renderWidget, renderer)
  }
}

export const registerTidesWidgetTaskHandler = (): void => {
  registerWidgetTaskHandler(tidesWidgetTaskHandler)
}
