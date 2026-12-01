import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, useCallback } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const getMoonSignMock = vi.fn((date: Date) =>
  date.getUTCHours() < 12 ? 'Aries' : 'Taurus',
)

vi.mock('@tides/astro', () => ({
  getMoonSign: (date: Date) => getMoonSignMock(date),
}))

let activeLocale = 'en'

vi.mock('../../language', () => ({
  useTranslate: () =>
    useCallback(
      (key: string, replace?: Record<string, string>) =>
        replace?.sign ? `${activeLocale}:${key}:${replace.sign}` : `${activeLocale}:${key}`,
      [activeLocale],
    ),
}))

import { clearMoonSignCache, useMoonInSign } from './use-moon-in-sign'

const renderHook = (capturedAt: string): string | undefined => {
  let captured: string | undefined
  const Probe = () => {
    captured = useMoonInSign(capturedAt, true)
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return captured
}

describe('[useMoonInSign]', () => {
  beforeEach(() => {
    clearMoonSignCache()
    getMoonSignMock.mockClear()
    activeLocale = 'en'
  })

  it('Given two entries on the same UTC calendar day but straddling a sign boundary, should resolve each to its own instant', () => {
    const beforeMidday = '2026-05-15T02:00:00.000Z'
    const afterMidday = '2026-05-15T20:00:00.000Z'

    expect(renderHook(beforeMidday)).toBe('en:journey.sky.moon-in:en:astro.sign.aries')
    expect(renderHook(afterMidday)).toBe('en:journey.sky.moon-in:en:astro.sign.taurus')
  })

  it('Given the language switches while mounted, should recompose the translated text', () => {
    const capturedAt = '2026-05-15T02:00:00.000Z'
    let captured: string | undefined
    const Probe = () => {
      captured = useMoonInSign(capturedAt, true)
      return null
    }

    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(createElement(Probe))
    })
    expect(captured).toBe('en:journey.sky.moon-in:en:astro.sign.aries')

    activeLocale = 'es'
    act(() => {
      renderer.update(createElement(Probe))
    })
    expect(captured).toBe('es:journey.sky.moon-in:es:astro.sign.aries')
  })

  it('Given the same instant resolved twice, should reuse the cached sign instead of recomputing', () => {
    const capturedAt = '2026-05-15T02:00:00.000Z'
    renderHook(capturedAt)
    renderHook(capturedAt)
    expect(getMoonSignMock).toHaveBeenCalledTimes(1)
  })

  it('Given clearMoonSignCache runs, should force the next resolve to recompute', () => {
    const capturedAt = '2026-05-15T02:00:00.000Z'
    renderHook(capturedAt)
    clearMoonSignCache()
    renderHook(capturedAt)
    expect(getMoonSignMock).toHaveBeenCalledTimes(2)
  })
})
