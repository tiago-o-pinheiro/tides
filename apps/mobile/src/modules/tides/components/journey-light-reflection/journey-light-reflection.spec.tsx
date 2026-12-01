import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { describe, expect, it, vi } from 'vitest'
import { darkColors, typography } from '@tides/styleguide'

const reflection = vi.hoisted(() => ({
  current: null as null | { category: string; key: string; weekdayIndex?: number },
}))

vi.mock('react-native', () => ({
  Text: 'Text',
  StyleSheet: { create: (value: unknown) => value },
}))
vi.mock('react-native-reanimated', () => {
  const builder: Record<string, unknown> = {}
  const chain = () => builder
  Object.assign(builder, { duration: chain, delay: chain, easing: chain, withInitialValues: chain })
  return { default: { View: 'AnimatedView' }, FadeIn: builder, FadeInDown: builder, Easing: { bezier: () => (t: number) => t } }
})
vi.mock('@tides/ui/theme', () => ({
  useTheme: () => ({ scheme: 'dark', colors: darkColors }),
  byScheme: (build: (colors: typeof darkColors, scheme: 'dark') => unknown) => () => build(darkColors, 'dark'),
}))
const motion = vi.hoisted(() => ({ reduce: false }))
vi.mock('../../../../common/hooks/use-reduce-motion', () => ({ useReduceMotion: () => motion.reduce }))
vi.mock('../../../../common/lib/rise-entering', () => ({
  riseEntering: (args: { reduceMotion: boolean }) => ({ rise: !args.reduceMotion }),
}))
vi.mock('../../../language', () => ({ useTranslate: () => (key: string) => key }))
vi.mock('./hooks/use-light-reflection', () => ({ useLightReflection: () => reflection.current }))

import { JourneyLightReflection } from './journey-light-reflection'

const mount = () => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(JourneyLightReflection))
  })
  return tree
}

describe('[JourneyLightReflection]', () => {
  it('Given a texture recap, should render it left-aligned in the section sub, unclamped', () => {
    reflection.current = { category: 'recap', key: 'journey.light.recap.varied-week' }
    const text = mount().root.findByType('Text' as never)

    expect(text.children.join('')).toBe('journey.light.recap.varied-week')
    expect(text.props.style).toMatchObject({ textAlign: 'left', fontSize: typography.body.fontSize })
    expect(text.props.numberOfLines).toBeUndefined()
  })

  it.each([
    'journey.light.recap.heaviest-day',
    'journey.light.recap.heaviest-today',
    'journey.light.recap.lightest-day',
    'journey.light.recap.lightest-today',
  ])('Given a persisted %s, should render nothing', (key) => {
    reflection.current = { category: 'recap', key, weekdayIndex: 2 }

    expect(mount().toJSON()).toBeNull()
  })

  it.each([
    [false, true],
    [true, false],
  ])('Given reduce motion %s, should enter through riseEntering (rises: %s)', (reduce, rises) => {
    motion.reduce = reduce
    reflection.current = { category: 'recap', key: 'journey.light.recap.varied-week' }
    const view = mount().root.findByType('AnimatedView' as never)

    expect(view.props.entering).toEqual({ rise: rises })
    motion.reduce = false
  })
})
