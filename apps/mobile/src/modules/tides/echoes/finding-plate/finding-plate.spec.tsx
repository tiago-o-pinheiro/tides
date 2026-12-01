import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { SUPPORTED_LOCALES, translate, type SupportedLocale } from '@tides/translations'

const localeState = vi.hoisted(() => ({ current: 'en' as SupportedLocale }))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    StyleSheet: { create: (value: unknown) => value },
    Platform: { OS: 'ios' },
  }
})

vi.mock('react-native-reanimated', () => ({
  default: {
    View: (props: Record<string, unknown>) =>
      createElement('AnimatedView', props, (props as { children?: ReactNode }).children),
  },
  Easing: { bezier: () => (progress: number) => progress },
}))

vi.mock('../ledger-plate', () => ({
  AlmanacPlate: (props: { children?: ReactNode; variant?: string }) =>
    createElement('AlmanacPlate', props, props.children),
}))

vi.mock('../eco-rubric', () => ({
  EcoRubric: (props: { labelKey: string }) => createElement('EcoRubric', props),
}))

vi.mock('../../../language', () => ({
  useTranslate:
    () =>
    (id: string, replace?: Record<string, string>) =>
      translate(
        { id: id as never, ...(replace !== undefined ? { replace } : {}) },
        localeState.current,
      ),
}))

import { FindingPlate } from './finding-plate'
import { FINDING_BODY_MAX_LINES } from './constants'

const ENTERING = {} as never

const BODY =
  'Some people feel most stirred in the days around the full moon — you may be one of them.'

const render = (bodies: readonly string[]): TestRenderer.ReactTestInstance | null => {
  let renderer: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    renderer = TestRenderer.create(
      createElement(FindingPlate, { bodies, rubricEntering: ENTERING, cardEntering: ENTERING }),
    )
  })
  if (renderer === null) throw new Error('The finding plate did not render')
  return (renderer as TestRenderer.ReactTestRenderer).root
}

const textsOf = (node: TestRenderer.ReactTestInstance): unknown[] =>
  node.findAllByType('Text' as never).map((child) => child.props.children)

describe('[FindingPlate] composition', () => {
  it('Given no finding, should render nothing at all — no rubric, no empty plate', () => {
    const root = render([])
    expect(root?.findAllByType('EcoRubric' as never)).toHaveLength(0)
    expect(root?.findAllByType('AlmanacPlate' as never)).toHaveLength(0)
  })

  it('Given a finding, should give it its own chapter rubric and one plate', () => {
    const root = render([BODY])!
    expect(root.findAllByType('EcoRubric' as never)[0]?.props.labelKey).toBe(
      'notice.patterns.rubric',
    )
    expect(root.findAllByType('AlmanacPlate' as never)).toHaveLength(1)
  })

  it('Given a finding, should carry the eyebrow and the body, and no title between them', () => {
    expect(textsOf(render([BODY])!)).toEqual(['A PATTERN', BODY])
  })

  it('Given several qualified patterns, should give each its own plate under one rubric', () => {
    const bodies = [BODY, 'Warm days have sometimes carried more intensity.']
    const root = render(bodies)!
    expect(root.findAllByType('EcoRubric' as never)).toHaveLength(1)
    expect(root.findAllByType('AlmanacPlate' as never)).toHaveLength(2)
    expect(textsOf(root)).toEqual(['PATTERNS', ...bodies])
    expect(
      root
        .findAllByType('View' as never)
        .filter((node) => node.props.accessible === true)
        .map((node) => node.props.accessibilityLabel),
    ).toEqual([`PATTERNS. ${BODY}`, bodies[1]])
  })

  it('should stand the finding on the raised plate — its internal air is the whole hierarchy', () => {
    expect(render([BODY])!.findByType('AlmanacPlate' as never).props.variant).toBe('raised')
  })

  it('should carry no graphic — a mark beside a statistical finding is a chart in all but name', () => {
    const root = render([BODY])!
    expect(root.findAllByType('Glyph' as never)).toHaveLength(0)
    expect(root.findAllByType('Svg' as never)).toHaveLength(0)
  })

  it('should offer nothing to press — nothing is authored behind it', () => {
    const root = render([BODY])!
    expect(root.findAllByType('Pressable' as never)).toHaveLength(0)
    expect(root.findAllByType('TouchableOpacity' as never)).toHaveLength(0)
  })
})

describe('[FindingPlate] the reader who cannot see it', () => {
  it('should compose one accessible group per card, "eyebrow. body"', () => {
    const root = render([BODY])!
    const group = root
      .findAllByType('View' as never)
      .find((node) => node.props.accessible === true)

    expect(group?.props.accessibilityLabel).toBe(`A PATTERN. ${BODY}`)
    expect(
      root.findAllByType('View' as never).filter((node) => node.props.accessible === true),
    ).toHaveLength(1)
  })

  it.each(SUPPORTED_LOCALES)('Given %s, should speak the eyebrow in that locale', (locale) => {
    localeState.current = locale
    const eyebrow = translate({ id: 'notice.patterns.eyebrow' }, locale)
    expect(textsOf(render([BODY])!)[0]).toBe(eyebrow)
    localeState.current = 'en'
  })

  it.each(SUPPORTED_LOCALES)('Given %s and several cards, should use a plural eyebrow', (locale) => {
    localeState.current = locale
    const eyebrow = translate({ id: 'notice.patterns.eyebrow.plural' }, locale)
    const root = render([BODY, 'Another qualified pattern.'])!
    expect(textsOf(root)[0]).toBe(eyebrow)
    expect(
      root.findAllByType('View' as never).find((node) => node.props.accessible === true)
        ?.props.accessibilityLabel,
    ).toBe(`${eyebrow}. ${BODY}`)
    localeState.current = 'en'
  })
})

describe('[FindingPlate] the truncation guard', () => {
  it('should clamp the body only where no shipped body reaches', () => {
    const root = render([BODY])!
    const body = root.findAllByType('Text' as never)[1]
    expect(body?.props.numberOfLines).toBe(FINDING_BODY_MAX_LINES)
    expect(body?.props.maxFontSizeMultiplier).toBe(1.6)
  })

  it('Given five cards at large type, should keep the full body budget on every independent plate', () => {
    const bodies = Array.from({ length: 5 }, (_, index) => `${BODY} ${index}`)
    const root = render(bodies)!
    const bodyTexts = root
      .findAllByType('Text' as never)
      .filter((node) => bodies.includes(node.props.children))

    expect(root.findAllByType('AlmanacPlate' as never)).toHaveLength(5)
    expect(bodyTexts).toHaveLength(5)
    for (const body of bodyTexts) {
      expect(body.props.numberOfLines).toBe(FINDING_BODY_MAX_LINES)
      expect(body.props.maxFontSizeMultiplier).toBe(1.6)
    }
  })
})
