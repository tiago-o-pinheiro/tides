import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({ appActive: true }))

vi.mock('../../../common/components', () => ({}))

vi.mock('../../language', () => ({}))

vi.mock('../../../common/components/ambient-motion/hooks/use-app-active', () => ({
  useAppActive: () => mocks.appActive,
}))

import { useLocalDayNow } from './use-local-day-now'

describe('[useLocalDayNow]', () => {
  let observed: Date | null = null

  const Probe = () => {
    observed = useLocalDayNow()
    return null
  }

  const renderProbe = (): ReturnType<typeof TestRenderer.create> => {
    let renderer: ReturnType<typeof TestRenderer.create> | undefined
    act(() => {
      renderer = TestRenderer.create(createElement(Probe))
    })
    if (renderer === undefined) throw new Error('the probe did not mount')
    return renderer
  }

  const rerender = (renderer: ReturnType<typeof TestRenderer.create>): void => {
    act(() => {
      renderer.update(createElement(Probe))
    })
  }

  beforeEach(() => {
    observed = null
    mocks.appActive = true
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 8, 8, 23, 50, 0))
  })

  afterEach(() => {
    vi.useRealTimers()
    mocks.appActive = true
  })

  it('Given a re-render while the app stays foregrounded, should return the same instant', () => {
    const renderer = renderProbe()
    const atMount = observed

    vi.setSystemTime(new Date(2026, 8, 8, 23, 55, 0))
    rerender(renderer)

    expect(observed).toBe(atMount)
  })

  it('Given a foreground return after local midnight, should return the new day', () => {
    const renderer = renderProbe()
    const atMount = observed

    mocks.appActive = false
    rerender(renderer)

    vi.setSystemTime(new Date(2026, 8, 9, 0, 20, 0))
    mocks.appActive = true
    rerender(renderer)

    expect(observed).not.toBe(atMount)
    expect(observed?.getDate()).toBe(9)
  })

  it('Given a foreground return still inside the same local day, should keep the mounted instant', () => {
    const renderer = renderProbe()
    const atMount = observed

    mocks.appActive = false
    rerender(renderer)

    vi.setSystemTime(new Date(2026, 8, 8, 23, 59, 0))
    mocks.appActive = true
    rerender(renderer)

    expect(observed).toBe(atMount)
  })
})
