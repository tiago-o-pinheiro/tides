import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  handlers: [] as Array<(next: string) => void>,
  removed: 0,
}))

vi.mock('react-native', () => ({
  AppState: {
    addEventListener: (_event: string, handler: (next: string) => void) => {
      mocks.handlers.push(handler)
      return {
        remove: () => {
          mocks.removed += 1
          mocks.handlers = mocks.handlers.filter((held) => held !== handler)
        },
      }
    },
  },
}))

import { useBackgroundDismiss } from './use-background-dismiss'

type Args = Parameters<typeof useBackgroundDismiss>[0]

const renderDismiss = (args: Args) => {
  const Probe = (props: Args) => {
    useBackgroundDismiss(props)
    return null
  }
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, args))
  })
  return {
    rerender: (next: Args) => {
      act(() => {
        renderer.update(createElement(Probe, next))
      })
    },
    unmount: () => {
      act(() => {
        renderer.unmount()
      })
    },
  }
}

const emit = (next: string) => {
  act(() => {
    for (const handler of [...mocks.handlers]) handler(next)
  })
}

const onBackground = vi.fn()

beforeEach(() => {
  mocks.handlers = []
  mocks.removed = 0
  onBackground.mockClear()
})

describe('[useBackgroundDismiss]', () => {
  it('Given the app goes to the background, should dismiss', () => {
    renderDismiss({ enabled: true, onBackground })

    emit('background')

    expect(onBackground).toHaveBeenCalledOnce()
  })

  it('Given a Control Centre pull or an app-switcher peek, should not dismiss', () => {
    renderDismiss({ enabled: true, onBackground })

    emit('inactive')

    expect(onBackground).not.toHaveBeenCalled()
  })

  it('Given the app returns to the foreground, should not dismiss', () => {
    renderDismiss({ enabled: true, onBackground })

    emit('active')

    expect(onBackground).not.toHaveBeenCalled()
  })

  it('Given the flow is closed, should not subscribe at all', () => {
    renderDismiss({ enabled: false, onBackground })

    expect(mocks.handlers).toHaveLength(0)
  })

  it('Given the flow closes, should release its subscription', () => {
    const dismiss = renderDismiss({ enabled: true, onBackground })

    dismiss.rerender({ enabled: false, onBackground })

    expect(mocks.removed).toEqual(1)
    expect(mocks.handlers).toHaveLength(0)
  })
})
