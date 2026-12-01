import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'
import { palettes, sizes } from '@tides/styleguide'

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return { View: primitive('View'), Text: primitive('Text'), StyleSheet: { create: (styles: unknown) => styles } }
})
vi.mock('react-native-reanimated', () => ({
  default: { View: (props: Record<string, unknown>) => createElement('AnimatedView', props, props.children as ReactNode) },
  Easing: { bezier: () => (progress: number) => progress },
}))
vi.mock('@tides/ui', () => ({
  BoxRule: () => createElement('BoxRule'),
  BoxHeader: (props: Record<string, unknown>) => createElement('BoxHeader', props),
  Plate: (props: Record<string, unknown>) => createElement('Plate', props, props.children as ReactNode),
}))
vi.mock('@tides/ui/theme', () => ({
  useTheme: () => ({ colors: palettes.dark, scheme: 'dark' }),
  byScheme: <T,>(build: (colors: unknown) => T) => () => build(palettes.dark),
}))
vi.mock('../../../language', () => ({ useTranslate: () => (key: string) => key }))
vi.mock('../../../../common/hooks/use-capped-line-height', () => ({ useCappedLineHeight: (lineHeight: number) => lineHeight }))
vi.mock('../day-dots/day-dots', () => ({ DayDots: (props: Record<string, unknown>) => createElement('DayDots', props) }))

import { PatternsBox } from './patterns-box'

const finding = (id: string, body: string) => ({ id, body, contextJson: { dayEvidence: { id } } }) as unknown as Models.InsightItem

const mount = (findings: readonly Models.InsightItem[]) => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(PatternsBox, { findings }))
  })
  return tree.root
}

describe('[PatternsBox]', () => {
  it('Given findings, should title the box and show each finding clamped to four lines with its own dots and no door', () => {
    const root = mount([finding('a', 'You tend to feel lighter after rain.'), finding('b', 'Full moons often ask for quiet.')])
    const bodies = root.findAllByType('Text' as never)

    expect(root.findByType('BoxHeader' as never).props.title).toBe('echoes.repeats.title')
    expect(bodies.map((node) => node.props.children)).toEqual(['You tend to feel lighter after rain.', 'Full moons often ask for quiet.'])
    expect(bodies.every((node) => node.props.numberOfLines === 4 && node.props.ellipsizeMode === 'tail')).toBe(true)
    expect(bodies[0]!.props.maxFontSizeMultiplier).toBe(sizes.fontScaleCeiling.body)
    expect(root.findAllByType('DayDots' as never)).toHaveLength(2)
    expect(root.findAllByType('BoxRule' as never)).toHaveLength(1)
  })

  it('Given one finding, should draw no rule', () => {
    expect(mount([finding('a', 'One.')]).findAllByType('BoxRule' as never)).toHaveLength(0)
  })

  it('Given the data has not earned a pattern, should draw no box', () => {
    expect(mount([]).findAllByType('Plate' as never)).toHaveLength(0)
  })
})
