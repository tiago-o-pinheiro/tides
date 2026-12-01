import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  backListeners: [] as Array<() => boolean>,
  removed: 0,
  transition: { mounted: false, surfaceStyle: {} },
}))

vi.mock('react-native', () => ({
  BackHandler: {
    addEventListener: (_event: string, listener: () => boolean) => {
      mocks.backListeners.push(listener)
      return {
        remove: () => {
          mocks.removed += 1
          mocks.backListeners = mocks.backListeners.filter((held) => held !== listener)
        },
      }
    },
  },
  StyleSheet: { create: (styles: unknown) => styles, absoluteFillObject: {} },
}))
vi.mock('react-native-reanimated', () => ({
  default: {
    View: (props: Record<string, unknown>) =>
      createElement('AnimatedView', props, (props as { children?: ReactNode }).children),
  },
}))
vi.mock('@tides/ui/theme', () => ({
  useTheme: () => ({ scheme: 'dark' }),
  byScheme: () => () => ({ host: {} }),
}))
vi.mock('../../../../../common/hooks/use-surface-transition', () => ({
  useSurfaceTransition: ({ open }: { open: boolean }) => ({
    mounted: open || mocks.transition.mounted,
    surfaceStyle: mocks.transition.surfaceStyle,
  }),
}))
vi.mock('../../views/AwarenessReview.view', () => ({
  AwarenessReviewView: (props: Record<string, unknown>) => createElement('AwarenessReviewView', props),
}))

import { AwarenessReviewHost } from './awareness-review-host'

const mount = (open: boolean, onClose: () => void = vi.fn()) => {
  let tree: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    tree = TestRenderer.create(createElement(AwarenessReviewHost, { open, onClose }))
  })
  const rendered = tree as unknown as TestRenderer.ReactTestRenderer
  return {
    rendered,
    onClose,
    rerender: (next: boolean) =>
      act(() => rendered.update(createElement(AwarenessReviewHost, { open: next, onClose }))),
    page: () => rendered.root.findAllByType('AwarenessReviewView' as never),
  }
}

describe('[AwarenessReviewHost]', () => {
  beforeEach(() => {
    mocks.backListeners = []
    mocks.removed = 0
    mocks.transition.mounted = false
  })

  it('Given the page is closed, should mount nothing and listen for nothing', () => {
    const host = mount(false)

    expect(host.page()).toHaveLength(0)
    expect(mocks.backListeners).toHaveLength(0)
  })

  it('Given the page opens, should mount the review and let its back button close it', () => {
    const host = mount(true)

    expect(host.page()).toHaveLength(1)
    host.page()[0]?.props.onBack()
    expect(host.onClose).toHaveBeenCalledTimes(1)
  })

  it('Given the hardware back button while open, should close the page and swallow the press', () => {
    const host = mount(true)

    let handled: boolean | undefined
    act(() => {
      handled = mocks.backListeners[0]?.()
    })

    expect(handled).toBe(true)
    expect(host.onClose).toHaveBeenCalledTimes(1)
  })

  it('Given the page closes, should unmount it and stop listening for the back button', () => {
    const host = mount(true)

    host.rerender(false)

    expect(host.page()).toHaveLength(0)
    expect(mocks.removed).toBe(1)
    expect(mocks.backListeners).toHaveLength(0)
  })

  it('Given the surface is still leaving, should keep the review mounted without a back listener', () => {
    const host = mount(true)
    mocks.transition.mounted = true

    host.rerender(false)

    expect(host.page()).toHaveLength(1)
    expect(mocks.backListeners).toHaveLength(0)
  })
})
