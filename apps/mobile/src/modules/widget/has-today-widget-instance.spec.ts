import { describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  os: 'android' as 'android' | 'ios',
  getWidgetInfo: vi.fn(),
}))

vi.mock('react-native', () => ({
  Platform: {
    get OS() {
      return mocks.os
    },
  },
}))
vi.mock('react-native-android-widget', () => ({ getWidgetInfo: mocks.getWidgetInfo }))

const { hasTodayWidgetInstance } = await import('./has-today-widget-instance')

describe('[hasTodayWidgetInstance]', () => {
  it('Given iOS, should return false without asking the native module — there is no iOS Today widget to feed', async () => {
    mocks.os = 'ios'

    const result = await hasTodayWidgetInstance()

    expect(result).toBe(false)
    expect(mocks.getWidgetInfo).not.toHaveBeenCalled()
  })

  it('Given Android with a placed Today widget, should ask for it by its own name, not the sky widget’s', async () => {
    mocks.os = 'android'
    mocks.getWidgetInfo.mockResolvedValueOnce([{ widgetId: 4 }])

    const result = await hasTodayWidgetInstance()

    expect(mocks.getWidgetInfo).toHaveBeenCalledWith('TodayWidget')
    expect(result).toBe(true)
  })

  it('Given Android with no placed Today widget, should return false', async () => {
    mocks.os = 'android'
    mocks.getWidgetInfo.mockResolvedValueOnce([])

    expect(await hasTodayWidgetInstance()).toBe(false)
  })

  it('Given the native query itself fails, should fail open rather than silently skip a real build', async () => {
    mocks.os = 'android'
    mocks.getWidgetInfo.mockRejectedValueOnce(new Error('bridge unavailable'))

    expect(await hasTodayWidgetInstance()).toBe(true)
  })
})
