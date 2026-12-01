import { describe, expect, it, vi } from 'vitest'

const libraryMocks = vi.hoisted(() => ({ requestWidgetUpdate: vi.fn() }))
vi.mock('react-native-android-widget', () => ({
  requestWidgetUpdate: libraryMocks.requestWidgetUpdate,
}))

const renderMocks = vi.hoisted(() => ({ renderTodayWidget: vi.fn() }))
vi.mock('./render-today-widget', () => ({ renderTodayWidget: renderMocks.renderTodayWidget }))

const sentryMocks = vi.hoisted(() => ({ captureException: vi.fn() }))
vi.mock('@sentry/react-native', () => ({ captureException: sentryMocks.captureException }))

describe('[requestTodayWidgetUpdate]', () => {
  it('Given Android, should redraw by the Today widget’s own name and forward the real widgetInfo to its renderer', async () => {
    vi.resetModules()
    libraryMocks.requestWidgetUpdate.mockClear()
    renderMocks.renderTodayWidget.mockClear()
    vi.doMock('react-native', () => ({ Platform: { OS: 'android' } }))

    const { requestTodayWidgetUpdate } = await import('./request-today-widget-update')
    await requestTodayWidgetUpdate()

    expect(libraryMocks.requestWidgetUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ widgetName: 'TodayWidget', renderWidget: expect.any(Function) }),
    )

    const { renderWidget } = libraryMocks.requestWidgetUpdate.mock.calls[0]![0]
    const widgetInfo = { widgetName: 'TodayWidget', widgetId: 2, width: 150, height: 150 }
    renderWidget(widgetInfo)

    expect(renderMocks.renderTodayWidget).toHaveBeenCalledWith(widgetInfo)

    vi.doUnmock('react-native')
    vi.resetModules()
  })

  it('Given iOS, should do nothing at all rather than reach for a target that does not exist', async () => {
    vi.resetModules()
    libraryMocks.requestWidgetUpdate.mockClear()
    vi.doMock('react-native', () => ({ Platform: { OS: 'ios' } }))

    const { requestTodayWidgetUpdate } = await import('./request-today-widget-update')

    await expect(requestTodayWidgetUpdate()).resolves.toBeUndefined()
    expect(libraryMocks.requestWidgetUpdate).not.toHaveBeenCalled()

    vi.doUnmock('react-native')
    vi.resetModules()
  })

  it('Given the bridge rejects, should report it to Sentry rather than reject the caller mid-sync', async () => {
    vi.resetModules()
    sentryMocks.captureException.mockClear()
    libraryMocks.requestWidgetUpdate.mockRejectedValueOnce(new Error('bridge unavailable'))
    vi.doMock('react-native', () => ({ Platform: { OS: 'android' } }))

    const { requestTodayWidgetUpdate } = await import('./request-today-widget-update')

    await expect(requestTodayWidgetUpdate()).resolves.toBeUndefined()
    expect(sentryMocks.captureException).toHaveBeenCalledWith(
      expect.any(Error),
      expect.objectContaining({ tags: { operation: 'today-widget-request-update' } }),
    )

    vi.doUnmock('react-native')
    vi.resetModules()
  })
})
