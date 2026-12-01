import { describe, expect, it, vi, beforeEach } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const env = vi.hoisted(() => ({
  getSky: vi.fn(),
}))

vi.mock('@tides/astro', () => ({ getSky: env.getSky }))

import { useTonightMoon } from './use-tonight-moon'

const FIRST_QUARTER = { phase: 'firstQuarter', illumination: 0.52, age: 7.6, waxing: true }

const readHook = () => {
  const seen: unknown[] = []
  const Probe = () => {
    seen.push(useTonightMoon())
    return null
  }
  let renderer: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    renderer = TestRenderer.create(createElement(Probe))
  })
  return { seen, rerender: () => act(() => renderer!.update(createElement(Probe))) }
}

describe('[useTonightMoon]', () => {
  beforeEach(() => {
    env.getSky.mockReset()
  })

  it('Given a computed sky, should return tonight’s moon phase', () => {
    env.getSky.mockReturnValue({ moonPhase: FIRST_QUARTER, sun: {}, moon: {} })

    expect(readHook().seen).toEqual([FIRST_QUARTER])
  })

  it('Given a degraded sky, should return no moon rather than a fabricated one', () => {
    env.getSky.mockReturnValue({
      moonPhase: { phase: 'new', illumination: 0, age: 0, waxing: true },
      sun: {},
      moon: {},
      degraded: true,
    })

    expect(readHook().seen).toEqual([null])
  })

  it('Given a re-render, should read the sky once, at mount', () => {
    env.getSky.mockReturnValue({ moonPhase: FIRST_QUARTER, sun: {}, moon: {} })

    const { seen, rerender } = readHook()
    rerender()

    expect(env.getSky).toHaveBeenCalledTimes(1)
    expect(seen).toEqual([FIRST_QUARTER, FIRST_QUARTER])
  })
})
