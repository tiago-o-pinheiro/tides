import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { palettes, sizes, typography } from '@tides/styleguide'

vi.mock('react-native', () => {
  const primitive =
    (name: string) => (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    StyleSheet: { create: <T,>(styles: T) => styles },
  }
})
vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))
vi.mock('../../../../../common/components', () => ({
  IntensityFill: (props: Record<string, unknown>) => createElement('IntensityFill', props),
}))
vi.mock('../../../../../common/hooks/use-capped-line-height', () => ({
  useCappedLineHeight: (lineHeight: number) => lineHeight,
}))
vi.mock('../../../../language', () => ({
  useTranslate: () => (key: string) => key,
}))

import { IntensityFace } from './intensity-face'

const LABELS = ['i0', 'i1', 'i2', 'i3', 'i4']

const render = (onChange: (value: number) => void = () => {}) => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(IntensityFace, { value: 2, onChange, labels: LABELS }))
  })
  return renderer.root
}

describe('[IntensityFace]', () => {
  it('Given the step, should ask how strong it is as a header with a quieter line under it', () => {
    const [heading, sub] = render().findAllByType('Text' as never)

    expect(heading!.props).toMatchObject({
      children: 'entry.intensity.title',
      accessibilityRole: 'header',
      maxFontSizeMultiplier: sizes.fontScaleCeiling.display,
    })
    expect(sub!.props).toMatchObject({
      children: 'entry.intensity.sub',
      maxFontSizeMultiplier: sizes.field.fontScaleCeiling.note,
    })
  })

  it('Given the sub, should set it in the step sub face and the secondary ink, as board C.1 draws it', () => {
    const [, sub] = render().findAllByType('Text' as never)
    const style = Object.assign({}, ...(sub!.props.style as Record<string, unknown>[]))

    expect(style).toMatchObject({
      fontFamily: typography.body.fontFamily,
      fontSize: typography.body.fontSize,
      lineHeight: typography.body.lineHeight,
      color: palettes.dark.text.secondary,
    })
  })

  it('Given the wave, should hand it the value, the words, the change and the question as the group name', () => {
    const onChange = vi.fn()
    const fill = render(onChange).findByType('IntensityFill' as never)

    expect(fill.props).toMatchObject({ value: 2, labels: LABELS, accessibilityLabel: 'entry.intensity.title' })
    fill.props.onChange(4)
    expect(onChange).toHaveBeenCalledWith(4)
  })
})
