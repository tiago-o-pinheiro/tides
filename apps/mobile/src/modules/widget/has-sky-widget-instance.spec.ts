import { describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  os: 'android' as 'android' | 'ios',
  getWidgetInfo: vi.fn(),
}))

vi.mock('react-native', () => ({ Platform: { get OS() { return mocks.os } } }))
vi.mock('react-native-android-widget', () => ({ getWidgetInfo: mocks.getWidgetInfo }))

const { hasSkyWidgetInstance } = await import('./has-sky-widget-instance')

describe('[hasSkyWidgetInstance]', () => {
  it('Given iOS, should return true without asking the native module', async () => {
    mocks.os = 'ios'

    const result = await hasSkyWidgetInstance()

    expect(result).toBe(true)
    expect(mocks.getWidgetInfo).not.toHaveBeenCalled()
  })

  it('Given Android with at least one placed widget, should return true', async () => {
    mocks.os = 'android'
    mocks.getWidgetInfo.mockResolvedValueOnce([{ widgetId: 1 }])

    const result = await hasSkyWidgetInstance()

    expect(mocks.getWidgetInfo).toHaveBeenCalledWith('SkyWidget')
    expect(result).toBe(true)
  })

  it('Given Android with no placed widget, should return false', async () => {
    mocks.os = 'android'
    mocks.getWidgetInfo.mockResolvedValueOnce([])

    const result = await hasSkyWidgetInstance()

    expect(result).toBe(false)
  })

  it('Given the native query itself fails, should fail open (true) rather than silently skip a real build', async () => {
    mocks.os = 'android'
    mocks.getWidgetInfo.mockRejectedValueOnce(new Error('bridge unavailable'))

    const result = await hasSkyWidgetInstance()

    expect(result).toBe(true)
  })
})
