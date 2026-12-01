import { describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  hasSkyWidgetInstance: vi.fn(async () => false),
  hasTodayWidgetInstance: vi.fn(async () => false),
}))

vi.mock('./has-sky-widget-instance', () => ({
  hasSkyWidgetInstance: mocks.hasSkyWidgetInstance,
}))
vi.mock('./has-today-widget-instance', () => ({
  hasTodayWidgetInstance: mocks.hasTodayWidgetInstance,
}))

const { hasAnyWidgetInstance } = await import('./has-any-widget-instance')

describe('[hasAnyWidgetInstance]', () => {
  it('Given only the Today widget is placed, should still let the payload build run — the old sky-only gate would have starved it forever', async () => {
    mocks.hasSkyWidgetInstance.mockResolvedValueOnce(false)
    mocks.hasTodayWidgetInstance.mockResolvedValueOnce(true)

    expect(await hasAnyWidgetInstance()).toBe(true)
  })

  it('Given only the sky widget is placed, should let the build run', async () => {
    mocks.hasSkyWidgetInstance.mockResolvedValueOnce(true)

    expect(await hasAnyWidgetInstance()).toBe(true)
  })

  it('Given the sky widget is placed, should not spend a second bridge call asking about the other one', async () => {
    mocks.hasSkyWidgetInstance.mockResolvedValueOnce(true)
    mocks.hasTodayWidgetInstance.mockClear()

    await hasAnyWidgetInstance()

    expect(mocks.hasTodayWidgetInstance).not.toHaveBeenCalled()
  })

  it('Given neither widget is placed, should skip the build — this is the cold-start freeze guard', async () => {
    mocks.hasSkyWidgetInstance.mockResolvedValueOnce(false)
    mocks.hasTodayWidgetInstance.mockResolvedValueOnce(false)

    expect(await hasAnyWidgetInstance()).toBe(false)
  })
})
