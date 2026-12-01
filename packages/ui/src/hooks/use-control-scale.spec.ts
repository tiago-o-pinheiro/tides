import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { useControlScale } from './use-control-scale'

const mocks = vi.hoisted(() => ({
  fontScale: 1,
  scale: { slope: 0.5, cap: 1.35 },
}))

vi.mock('react-native', () => ({
  useWindowDimensions: () => ({ fontScale: mocks.fontScale }),
}))

vi.mock('@tides/styleguide', () => ({
  sizes: { control: { scale: mocks.scale } },
}))

const renderControlScale = (fontScale: number) => {
  mocks.fontScale = fontScale
  let captured: number | undefined
  const Probe = () => {
    captured = useControlScale()
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return captured!
}

describe('[useControlScale]', () => {
  it('Given the OS font scale is 1, should return 1', () => {
    expect(renderControlScale(1)).toBe(1)
  })

  it('Given the OS font scale grows, should scale by the configured slope', () => {
    expect(renderControlScale(1.3)).toBeCloseTo(
      1 + 0.3 * mocks.scale.slope,
    )
  })

  it('Given a font scale far past the cap, should clamp at the configured ceiling', () => {
    expect(renderControlScale(4)).toBe(mocks.scale.cap)
  })
})
