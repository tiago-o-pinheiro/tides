import { describe, expect, it, vi } from 'vitest'

const libraryMocks = vi.hoisted(() => ({ registerWidgetTaskHandler: vi.fn() }))
vi.mock('react-native-android-widget', () => ({
  registerWidgetTaskHandler: libraryMocks.registerWidgetTaskHandler,
}))

const renderMocks = vi.hoisted(() => ({
  renderSkyWidget: vi.fn(),
  renderTodayWidget: vi.fn(),
  renderSkyWidgetSafeFallback: vi.fn(),
  renderTodayWidgetSafeFallback: vi.fn(),
}))
vi.mock('./render-sky-widget', () => ({ renderSkyWidget: renderMocks.renderSkyWidget }))
vi.mock('./render-today-widget', () => ({ renderTodayWidget: renderMocks.renderTodayWidget }))
vi.mock('./render-sky-widget-safe-fallback', () => ({
  renderSkyWidgetSafeFallback: renderMocks.renderSkyWidgetSafeFallback,
}))
vi.mock('./render-today-widget-safe-fallback', () => ({
  renderTodayWidgetSafeFallback: renderMocks.renderTodayWidgetSafeFallback,
}))

const sentryMocks = vi.hoisted(() => ({ captureException: vi.fn(), captureMessage: vi.fn() }))
vi.mock('@sentry/react-native', () => ({
  captureException: sentryMocks.captureException,
  captureMessage: sentryMocks.captureMessage,
}))

vi.mock('react-native', () => ({ PixelRatio: { getFontScale: () => 1 } }))

import {
  registerTidesWidgetTaskHandler,
  tidesWidgetTaskHandler,
} from './tides-widget-task-handler'

const infoFor = (widgetName: string) => ({
  widgetName,
  widgetId: 1,
  width: 130,
  height: 130,
  screenInfo: { screenHeightDp: 800, screenWidthDp: 400, density: 3, densityDpi: 480 },
})

const SKY_ELEMENT = { type: 'SkyWidget', props: {} }
const TODAY_ELEMENT = { type: 'TodayWidget', props: {} }
const SKY_FALLBACK = { type: 'FlexWidget', props: { fallback: 'sky' } }
const TODAY_FALLBACK = { type: 'FlexWidget', props: { fallback: 'today' } }

describe('[tidesWidgetTaskHandler] dispatch', () => {
  it('Given a SkyWidget update, should render the sky tree and never the Today tree', async () => {
    vi.clearAllMocks()
    renderMocks.renderSkyWidget.mockResolvedValueOnce(SKY_ELEMENT)
    const renderWidget = vi.fn()

    await tidesWidgetTaskHandler({
      widgetInfo: infoFor('SkyWidget'),
      widgetAction: 'WIDGET_UPDATE',
      renderWidget,
    })

    expect(renderMocks.renderSkyWidget).toHaveBeenCalledWith(infoFor('SkyWidget'), 1)
    expect(renderMocks.renderTodayWidget).not.toHaveBeenCalled()
    expect(renderWidget).toHaveBeenCalledWith(SKY_ELEMENT)
  })

  it('Given a TodayWidget update, should render the Today tree and never the sky tree — one process-wide handler makes this the bug that would otherwise ship silently', async () => {
    vi.clearAllMocks()
    renderMocks.renderTodayWidget.mockResolvedValueOnce(TODAY_ELEMENT)
    const renderWidget = vi.fn()

    await tidesWidgetTaskHandler({
      widgetInfo: infoFor('TodayWidget'),
      widgetAction: 'WIDGET_UPDATE',
      renderWidget,
    })

    expect(renderMocks.renderTodayWidget).toHaveBeenCalledWith(infoFor('TodayWidget'))
    expect(renderMocks.renderSkyWidget).not.toHaveBeenCalled()
    expect(renderWidget).toHaveBeenCalledWith(TODAY_ELEMENT)
  })

  it('Given an update for a widget name this app does not own, should draw nothing rather than guess a tree', async () => {
    vi.clearAllMocks()
    const renderWidget = vi.fn()

    await tidesWidgetTaskHandler({
      widgetInfo: infoFor('SomeOtherWidget'),
      widgetAction: 'WIDGET_UPDATE',
      renderWidget,
    })

    expect(renderWidget).not.toHaveBeenCalled()
    expect(renderMocks.renderSkyWidget).not.toHaveBeenCalled()
    expect(renderMocks.renderTodayWidget).not.toHaveBeenCalled()
  })

  it('Given a name with no renderer, should report it rather than fall silent — app.json drifting from the config constants would otherwise freeze that widget invisibly', async () => {
    vi.clearAllMocks()

    await tidesWidgetTaskHandler({
      widgetInfo: infoFor('SkyWidgetV2'),
      widgetAction: 'WIDGET_UPDATE',
      renderWidget: vi.fn(),
    })

    expect(sentryMocks.captureMessage).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        tags: { operation: 'widget-render-unknown-name', widgetName: 'SkyWidgetV2' },
      }),
    )
    expect(sentryMocks.captureException).not.toHaveBeenCalled()
  })

  it('Given a widget name this app does own, should report nothing — the unknown-name report is not a per-update log', async () => {
    vi.clearAllMocks()
    renderMocks.renderTodayWidget.mockResolvedValueOnce(TODAY_ELEMENT)

    await tidesWidgetTaskHandler({
      widgetInfo: infoFor('TodayWidget'),
      widgetAction: 'WIDGET_UPDATE',
      renderWidget: vi.fn(),
    })

    expect(sentryMocks.captureMessage).not.toHaveBeenCalled()
  })

  it('Given a WIDGET_DELETED action for either widget, should skip rendering entirely', async () => {
    vi.clearAllMocks()
    const renderWidget = vi.fn()

    await tidesWidgetTaskHandler({
      widgetInfo: infoFor('TodayWidget'),
      widgetAction: 'WIDGET_DELETED',
      renderWidget,
    })

    expect(renderMocks.renderTodayWidget).not.toHaveBeenCalled()
    expect(renderWidget).not.toHaveBeenCalled()
  })
})

describe('[tidesWidgetTaskHandler] failure containment', () => {
  it('Given renderWidget throws on the sky tree, should report it under the sky operation tag and redraw the sky safe fallback', async () => {
    vi.clearAllMocks()
    renderMocks.renderSkyWidget.mockResolvedValueOnce(SKY_ELEMENT)
    renderMocks.renderSkyWidgetSafeFallback.mockReturnValueOnce(SKY_FALLBACK)
    const renderWidget = vi
      .fn()
      .mockImplementationOnce(() => {
        throw new Error('toWidgetColor: unsupported color format')
      })
      .mockImplementationOnce(() => undefined)

    await expect(
      tidesWidgetTaskHandler({
        widgetInfo: infoFor('SkyWidget'),
        widgetAction: 'WIDGET_UPDATE',
        renderWidget,
      }),
    ).resolves.toBeUndefined()

    expect(renderWidget).toHaveBeenNthCalledWith(2, SKY_FALLBACK)
    expect(sentryMocks.captureException).toHaveBeenCalledWith(
      expect.any(Error),
      expect.objectContaining({ tags: { operation: 'sky-widget-render-tree' } }),
    )
  })

  it('Given renderWidget throws on the Today tree, should fall back to the Today safe frame, never the sky one', async () => {
    vi.clearAllMocks()
    renderMocks.renderTodayWidget.mockResolvedValueOnce(TODAY_ELEMENT)
    renderMocks.renderTodayWidgetSafeFallback.mockReturnValueOnce(TODAY_FALLBACK)
    const renderWidget = vi
      .fn()
      .mockImplementationOnce(() => {
        throw new Error('SvgWidget bridge unavailable')
      })
      .mockImplementationOnce(() => undefined)

    await tidesWidgetTaskHandler({
      widgetInfo: infoFor('TodayWidget'),
      widgetAction: 'WIDGET_UPDATE',
      renderWidget,
    })

    expect(renderWidget).toHaveBeenNthCalledWith(2, TODAY_FALLBACK)
    expect(renderMocks.renderSkyWidgetSafeFallback).not.toHaveBeenCalled()
    expect(sentryMocks.captureException).toHaveBeenCalledWith(
      expect.any(Error),
      expect.objectContaining({ tags: { operation: 'today-widget-render-tree' } }),
    )
  })

  it('Given even the safe fallback throws, should report a second failure and still never rethrow out of the headless task', async () => {
    vi.clearAllMocks()
    renderMocks.renderTodayWidget.mockResolvedValueOnce(TODAY_ELEMENT)
    renderMocks.renderTodayWidgetSafeFallback.mockReturnValueOnce(TODAY_FALLBACK)
    const renderWidget = vi.fn().mockImplementation(() => {
      throw new Error('AndroidWidget bridge unavailable')
    })

    await expect(
      tidesWidgetTaskHandler({
        widgetInfo: infoFor('TodayWidget'),
        widgetAction: 'WIDGET_UPDATE',
        renderWidget,
      }),
    ).resolves.toBeUndefined()

    expect(sentryMocks.captureException).toHaveBeenNthCalledWith(
      2,
      expect.any(Error),
      expect.objectContaining({ tags: { operation: 'today-widget-render-fallback' } }),
    )
  })

  it('Given renderTodayWidget itself rejects, should still draw the safe frame rather than let the task reject', async () => {
    vi.clearAllMocks()
    renderMocks.renderTodayWidget.mockRejectedValueOnce(new Error('unexpected'))
    renderMocks.renderTodayWidgetSafeFallback.mockReturnValueOnce(TODAY_FALLBACK)
    const renderWidget = vi.fn()

    await tidesWidgetTaskHandler({
      widgetInfo: infoFor('TodayWidget'),
      widgetAction: 'WIDGET_UPDATE',
      renderWidget,
    })

    expect(renderWidget).toHaveBeenCalledWith(TODAY_FALLBACK)
  })
})

describe('[registerTidesWidgetTaskHandler]', () => {
  it('Given it is called, should register exactly one handler for the whole process', () => {
    libraryMocks.registerWidgetTaskHandler.mockClear()

    registerTidesWidgetTaskHandler()

    expect(libraryMocks.registerWidgetTaskHandler).toHaveBeenCalledTimes(1)
    expect(libraryMocks.registerWidgetTaskHandler).toHaveBeenCalledWith(tidesWidgetTaskHandler)
  })
})
