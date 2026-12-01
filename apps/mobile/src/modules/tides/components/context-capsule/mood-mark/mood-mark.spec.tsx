import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('react-native', () => ({}))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

vi.mock('react-native-svg', () => ({
  default: 'Svg',
  Circle: 'Circle',
  Defs: 'Defs',
  RadialGradient: 'RadialGradient',
  Stop: 'Stop',
}))

vi.mock('@tides/ui/theme', async () => {
  const { palettes } = await vi.importActual<typeof import('@tides/styleguide')>('@tides/styleguide')
  return { useTheme: () => ({ colors: palettes.dark, isLight: false }) }
})

import { opacity } from '@tides/styleguide'
import { MoodMark } from './mood-mark'

describe('[MoodMark]', () => {
  it('Given the mark, should light its highlight at the mood-mark token and fade it to nothing', () => {
    let renderer!: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(createElement(MoodMark, { moodColorIdx: 2 }))
    })
    const stops = renderer.root.findAllByType('Stop' as never).map((stop) => stop.props.stopOpacity)

    expect(stops).toEqual([opacity.moodMarkHighlight, 0])
  })
})
