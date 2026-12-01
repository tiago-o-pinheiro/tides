import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({ completeFirstOpen: vi.fn() }))

vi.mock('../../modules/onboarding/lib/first-entry-handoff', () => ({
  completeFirstOpen: mocks.completeFirstOpen,
}))
vi.mock('../services/purchases', () => ({
  PremiumProvider: ({ children }: { children: ReactNode }) => createElement('PremiumProvider', null, children),
}))

const { FirstOpenLatch } = await import('./first-open-latch')

const render = async (onboardedAt: string | null, isServerFresh = true) => {
  let renderer!: TestRenderer.ReactTestRenderer
  await act(async () => {
    renderer = TestRenderer.create(
      createElement(FirstOpenLatch, { onboardedAt, isServerFresh, children: createElement('Child') }),
    )
  })
  return renderer
}

describe('[FirstOpenLatch]', () => {
  beforeEach(() => {
    mocks.completeFirstOpen.mockClear()
  })

  it('Given onboardedAt is null, should complete the first open once and render the child at once', async () => {
    const renderer = await render(null)

    expect(mocks.completeFirstOpen).toHaveBeenCalledOnce()
    expect(renderer.root.findAllByType('Child' as never)).toHaveLength(1)
  })

  it('Given onboardedAt is set, should not complete the first open', async () => {
    const renderer = await render('2026-08-01T00:00:00.000Z')

    expect(mocks.completeFirstOpen).not.toHaveBeenCalled()
    expect(renderer.root.findAllByType('Child' as never)).toHaveLength(1)
  })

  it('Given a cached user that is not server-fresh, should wait for the server before the first open', async () => {
    const renderer = await render(null, false)

    expect(mocks.completeFirstOpen).not.toHaveBeenCalled()
    expect(renderer.root.findAllByType('Child' as never)).toHaveLength(1)

    await act(async () => {
      renderer.update(
        createElement(FirstOpenLatch, { onboardedAt: null, isServerFresh: true, children: createElement('Child') }),
      )
    })

    expect(mocks.completeFirstOpen).toHaveBeenCalledOnce()
  })

  it('Given the latch flips after the first open, should not complete it again', async () => {
    const renderer = await render(null)

    await act(async () => {
      renderer.update(
        createElement(
          FirstOpenLatch,
          { onboardedAt: '2026-11-04T00:00:00.000Z', isServerFresh: true, children: createElement('Child') },
        ),
      )
    })

    expect(mocks.completeFirstOpen).toHaveBeenCalledOnce()
  })
})
