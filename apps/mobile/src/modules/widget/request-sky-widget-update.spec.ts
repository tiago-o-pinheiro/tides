import { describe, expect, it, vi } from 'vitest'

const libraryMocks = vi.hoisted(() => ({ requestWidgetUpdate: vi.fn() }))
vi.mock('react-native-android-widget', () => ({ requestWidgetUpdate: libraryMocks.requestWidgetUpdate }))

const renderMocks = vi.hoisted(() => ({ renderSkyWidget: vi.fn() }))
vi.mock('./render-sky-widget', () => ({ renderSkyWidget: renderMocks.renderSkyWidget }))

const sentryMocks = vi.hoisted(() => ({ captureException: vi.fn() }))
vi.mock('@sentry/react-native', () => ({ captureException: sentryMocks.captureException }))

const extensionStorageMocks = vi.hoisted(() => ({ reloadWidget: vi.fn() }))
vi.mock('@bacons/apple-targets', () => ({
  ExtensionStorage: class {
    static reloadWidget(name?: string) {
      extensionStorageMocks.reloadWidget(name)
    }
  },
}))

describe('[requestSkyWidgetUpdate]', () => {
  it('Given Android, should call requestWidgetUpdate with the sky widget name and a renderer that forwards to the shared renderSkyWidget with the device font scale', async () => {
    vi.resetModules()
    libraryMocks.requestWidgetUpdate.mockClear()
    renderMocks.renderSkyWidget.mockClear()
    vi.doMock('react-native', () => ({ Platform: { OS: 'android' }, PixelRatio: { getFontScale: () => 1.15 } }))

    const { requestSkyWidgetUpdate } = await import('./request-sky-widget-update')
    await requestSkyWidgetUpdate()

    expect(libraryMocks.requestWidgetUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ widgetName: 'SkyWidget', renderWidget: expect.any(Function) }),
    )

    const { renderWidget } = libraryMocks.requestWidgetUpdate.mock.calls[0]![0]
    const widgetInfo = { widgetName: 'SkyWidget', widgetId: 1, width: 130, height: 130 }
    renderWidget(widgetInfo)

    expect(renderMocks.renderSkyWidget).toHaveBeenCalledWith(widgetInfo, 1.15)

    vi.doUnmock('react-native')
    vi.resetModules()
  })

  it('Given iOS, should reload the widget timeline by kind through ExtensionStorage rather than the Android bridge', async () => {
    vi.resetModules()
    libraryMocks.requestWidgetUpdate.mockClear()
    extensionStorageMocks.reloadWidget.mockClear()
    vi.doMock('react-native', () => ({ Platform: { OS: 'ios' }, PixelRatio: { getFontScale: () => 1 } }))

    const { requestSkyWidgetUpdate } = await import('./request-sky-widget-update')
    await requestSkyWidgetUpdate()

    expect(extensionStorageMocks.reloadWidget).toHaveBeenCalledWith('SkyWidget')
    expect(libraryMocks.requestWidgetUpdate).not.toHaveBeenCalled()

    vi.doUnmock('react-native')
    vi.resetModules()
  })

  it('Given iOS and ExtensionStorage.reloadWidget throws, should report it to Sentry rather than reject the caller', async () => {
    vi.resetModules()
    sentryMocks.captureException.mockClear()
    extensionStorageMocks.reloadWidget.mockImplementationOnce(() => {
      throw new Error('native module unavailable')
    })
    vi.doMock('react-native', () => ({ Platform: { OS: 'ios' }, PixelRatio: { getFontScale: () => 1 } }))

    const { requestSkyWidgetUpdate } = await import('./request-sky-widget-update')

    await expect(requestSkyWidgetUpdate()).resolves.toBeUndefined()
    expect(sentryMocks.captureException).toHaveBeenCalledWith(
      expect.any(Error),
      expect.objectContaining({ tags: { operation: 'sky-widget-request-update' } }),
    )

    vi.doUnmock('react-native')
    vi.resetModules()
  })

  it('Given requestWidgetUpdate rejects (the AndroidWidget bridge, or an unhandled rejection surfacing from the library), should report it to Sentry rather than reject the caller', async () => {
    vi.resetModules()
    sentryMocks.captureException.mockClear()
    libraryMocks.requestWidgetUpdate.mockRejectedValueOnce(new Error('bridge unavailable'))
    vi.doMock('react-native', () => ({ Platform: { OS: 'android' }, PixelRatio: { getFontScale: () => 1 } }))

    const { requestSkyWidgetUpdate } = await import('./request-sky-widget-update')

    await expect(requestSkyWidgetUpdate()).resolves.toBeUndefined()
    expect(sentryMocks.captureException).toHaveBeenCalledWith(
      expect.any(Error),
      expect.objectContaining({ tags: { operation: 'sky-widget-request-update' } }),
    )

    vi.doUnmock('react-native')
    vi.resetModules()
  })
})
