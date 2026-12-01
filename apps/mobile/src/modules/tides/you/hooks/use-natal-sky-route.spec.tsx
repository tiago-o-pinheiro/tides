import { describe, expect, it } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { useNatalSkyRoute } from './use-natal-sky-route'

type Route = ReturnType<typeof useNatalSkyRoute>

const mount = (hostOpen: boolean) => {
  let held: Route | null = null
  const Probe = ({ open }: { open: boolean }) => {
    held = useNatalSkyRoute(open)
    return null
  }

  let tree: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    tree = TestRenderer.create(createElement(Probe, { open: hostOpen }))
  })
  const renderer = tree as unknown as TestRenderer.ReactTestRenderer

  return {
    read: (): Route => {
      if (!held) throw new Error('useNatalSkyRoute did not run')
      return held
    },
    setHostOpen: (open: boolean) => {
      act(() => {
        renderer.update(createElement(Probe, { open }))
      })
    },
  }
}

describe('[useNatalSkyRoute]', () => {
  it('Given You has just opened, should rest on the portrait rather than on the sky', () => {
    expect(mount(true).read().open).toBe(false)
  })

  it('Given the door is pressed, should stand the sky up', () => {
    const route = mount(true)

    act(() => {
      route.read().openSky()
    })

    expect(route.read().open).toBe(true)
  })

  it('Given You closes with the sky standing, should not hand the sky back on the next open', () => {
    const route = mount(true)

    act(() => {
      route.read().openSky()
    })
    route.setHostOpen(false)

    expect(route.read().open).toBe(false)

    route.setHostOpen(true)

    expect(route.read().open).toBe(false)
  })
})
