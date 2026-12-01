import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('react-native', () => ({
  Platform: { OS: 'ios', select: (spec: Record<string, unknown>) => spec.ios },
  TurboModuleRegistry: { get: () => null, getEnforcing: () => ({}) },
  StyleSheet: { create: <T,>(styles: T) => styles },
  Image: (props: Record<string, unknown>) => createElement('Image', props, (props as { children?: ReactNode }).children),
}))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))

import { sizes } from '@tides/styleguide'
import { THUMB_SOURCES } from '../../../lib/image-cell'
import { CellThumb } from './cell-thumb'

describe('[CellThumb]', () => {
  it('Given a cell, should render its thumb at 64 and radius 14, undimmed and hidden from accessibility', () => {
    let tree: TestRenderer.ReactTestRenderer
    act(() => {
      tree = TestRenderer.create(createElement(CellThumb, { cell: { band: 'noche', word: 'triste' } }))
    })
    const image = tree!.root.findByType('Image' as never)
    expect(image.props.source).toBe(THUMB_SOURCES['noche/triste'])
    expect(image.props.style).toEqual({
      width: sizes.cellImage.thumb,
      height: sizes.cellImage.thumb,
      borderRadius: sizes.cellImage.thumbRadius,
    })
    expect(image.props.style.opacity).toBeUndefined()
    expect(image.props.fadeDuration).toBe(0)
    expect(image.props.resizeMethod).toBe('resize')
    expect(image.props.accessible).toBe(false)
  })
})
