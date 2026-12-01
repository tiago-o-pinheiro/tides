import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, useRef, type ComponentType, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import {
  choicePairMeasure,
  colors,
  layout,
  sizes,
  spacing,
  typography,
} from '@tides/styleguide'
import { SUPPORTED_LOCALES, translate } from '@tides/translations'

const device = vi.hoisted(() => ({ fontScale: 1 }))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    Pressable: primitive('Pressable'),
    ScrollView: primitive('ScrollView'),
    StyleSheet: { create: (value: unknown) => value },
    useWindowDimensions: () => ({ fontScale: device.fontScale }),
    AccessibilityInfo: {
      isReduceMotionEnabled: () => Promise.resolve(false),
      addEventListener: () => ({ remove: () => {} }),
    },
  }
})

vi.mock('react-native-reanimated', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    default: {
      View: primitive('AnimatedView'),
      Text: primitive('Text'),
      createAnimatedComponent: () => primitive('AnimatedPressable'),
    },
    useAnimatedStyle: (factory: () => unknown) => factory(),
    useSharedValue: (initial: number) => {
      const held = useRef<{ value: number } | null>(null)
      if (!held.current) held.current = { value: initial }
      return held.current
    },
    withTiming: (toValue: number) => toValue,
    interpolateColor: (value: number, _input: number[], output: string[]) =>
      value >= 1 ? output[1] : output[0],
    Easing: { bezier: () => (progress: number) => progress },
  }
})

vi.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 44, bottom: 34, left: 0, right: 0 }),
}))

vi.mock('expo-haptics', () => ({
  impactAsync: vi.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('../../../../../language', () => ({
  useTranslate: () => (key: string) => key,
}))

vi.mock('@tides/ui', async () => ({
  Button: (await import('@tides/ui/components/button')).Button,
  ButtonPairContext: (await import('@tides/ui/components/button')).ButtonPairContext,
  IconButton: (props: Record<string, unknown>) =>
    createElement('IconButton', props),
}))

import { IntroSurface } from './intro-surface'
import { Button } from '@tides/ui'
import { stylesFor } from './styles'
import { createGreedyLineCount, createTextWidth } from '../../../../lib/ttf-text-width'

const styles = stylesFor('dark')

const require_ = createRequire(import.meta.url)
const bodyWidth = createTextWidth(
  require_.resolve('@expo-google-fonts/dm-sans/DMSans_400Regular.ttf'),
)
const bodyLines = createGreedyLineCount(bodyWidth)

const onAccept = vi.fn()
const onDecline = vi.fn()
const onLeave = vi.fn()

const hostType = (name: string) => name as unknown as ComponentType

const isInstance = (
  child: TestRenderer.ReactTestInstance | string,
): child is TestRenderer.ReactTestInstance => typeof child !== 'string'

// Every react-native primitive is mocked as a component that renders the host
// element of the same name, so a child's own `type` is the mock rather than the
// element the surface composed.
const hostNameOf = (instance: TestRenderer.ReactTestInstance): unknown =>
  typeof instance.type === 'string'
    ? instance.type
    : instance.findAll((held) => typeof held.type === 'string')[0]?.type

const renderSurface = () => {
  let created: TestRenderer.ReactTestRenderer | null = null
  const headerRef = { current: null }
  act(() => {
    created = TestRenderer.create(
      createElement(IntroSurface, { headerRef, onAccept, onDecline, onLeave }),
    )
  })
  const tree = created as unknown as TestRenderer.ReactTestRenderer
  const scroll = () => tree.root.findByType(hostType('ScrollView'))
  const pills = () => tree.root.findAllByType(hostType('AnimatedPressable'))
  const pillLabels = () =>
    pills().flatMap((held) => held.findAllByType(hostType('Text')))
  return {
    tree,
    scroll,
    pills,
    pillLabels,
    pill: (label: string) =>
      pills().find((found) => found.props.accessibilityLabel === label),
    rootView: () => {
      const [root] = tree.root.findAllByType(hostType('View'))
      if (!root) throw new Error('the intro surface rendered no root view')
      return root
    },
    chrome: () => tree.root.findByType(hostType('IconButton')),
    bodyTexts: () => {
      const inPill = new Set(pillLabels())
      return scroll()
        .findAllByType(hostType('Text'))
        .filter((text) => !inPill.has(text))
    },
  }
}

const flatStyle = (style: unknown): Record<string, unknown> =>
  Object.assign(
    {},
    ...(Array.isArray(style) ? style.flat(Infinity) : [style]).filter(Boolean),
  ) as Record<string, unknown>

const GEOMETRY = ['minHeight', 'paddingVertical', 'paddingHorizontal', 'borderRadius']

const geometryOf = (style: unknown): Record<string, unknown> => {
  const flat = flatStyle(style)
  return Object.fromEntries(GEOMETRY.map((key) => [key, flat[key]]))
}

const sourceOf = (file: string): string =>
  readFileSync(join(new URL('.', import.meta.url).pathname, file), 'utf-8')

beforeEach(() => {
  onAccept.mockClear()
  onDecline.mockClear()
  onLeave.mockClear()
})

describe('[IntroSurface] the two answers', () => {
  it('Given the surface, should hold exactly two pills and nothing else that can be pressed inside the column', () => {
    expect(renderSurface().pills()).toHaveLength(2)
  })

  it.each([1, 1.3, 2])(
    'Given the accept and the decline at fontScale %s, should draw them at identical geometry, so the refusal cannot wash out',
    (fontScale) => {
      device.fontScale = fontScale
      const surface = renderSurface()
      const accept = surface.pill('you.questions.intro.accept')
      const decline = surface.pill('you.questions.intro.decline')

      expect(geometryOf(decline?.props.style)).toEqual(
        geometryOf(accept?.props.style),
      )
      expect(geometryOf(accept?.props.style).minHeight).toBe(
        choicePairMeasure(fontScale),
      )
      expect(geometryOf(accept?.props.style).minHeight).toBeGreaterThanOrEqual(
        sizes.button.height.standard,
      )
      device.fontScale = 1
    },
  )

  it('Given the decline, should be a filled silhouette rather than a bare label', () => {
    const decline = renderSurface().pill('you.questions.intro.decline')

    expect(flatStyle(decline?.props.style).backgroundColor).toBe(
      colors.surface.button,
    )
  })

  it('Given a consent choice, should use one quiet fill and one ink for both paths', () => {
    const surface = renderSurface()
    const pair = surface.tree.root.findAllByType(Button)
    const accept = surface.pill('you.questions.intro.accept')
    const decline = surface.pill('you.questions.intro.decline')

    expect(pair.map((button) => button.props.variant)).toEqual(['secondary', 'secondary'])
    expect(flatStyle(accept?.props.style).backgroundColor).toBe(colors.surface.button)
    expect(flatStyle(decline?.props.style).backgroundColor).toBe(colors.surface.button)
    expect(flatStyle(accept?.findByType(hostType('Text')).props.style).color).toBe(colors.text.primary)
    expect(flatStyle(decline?.findByType(hostType('Text')).props.style).color).toBe(colors.text.primary)
  })

  it('Given the disclosure before the choice, should give each block its ruled breathing room', () => {
    expect(styles.framing.marginTop).toBe(spacing[8])
    expect(styles.terms.marginTop).toBe(spacing[8])
    expect(styles.terms.gap).toBe(spacing[4])
    expect(styles.decision.marginTop).toBe(spacing[13])
  })

  it('Given each pill is pressed, should call the matching action once', () => {
    const surface = renderSurface()

    act(() => {
      surface.pill('you.questions.intro.accept')?.props.onPress()
    })
    act(() => {
      surface.pill('you.questions.intro.decline')?.props.onPress()
    })

    expect(onAccept).toHaveBeenCalledOnce()
    expect(onDecline).toHaveBeenCalledOnce()
  })
})

describe('[IntroSurface] the affirmative act', () => {
  it('Given the accept pill, should carry the consent as its accessible name rather than a navigation word', () => {
    const accept = renderSurface().pill('you.questions.intro.accept')

    expect(accept?.props.accessibilityLabel).toBe('you.questions.intro.accept')
    expect(accept?.props.accessibilityRole).toBe('button')
  })

  it.each([...SUPPORTED_LOCALES])(
    'Given the %s accept label, should state the consent and never read as continue or next',
    (locale) => {
      const label = translate(
        { id: 'you.questions.intro.accept', replace: { appName: 'Tides' } },
        locale,
      )

      expect(label.length).toBeGreaterThan(0)
      expect(label).not.toMatch(
        /\b(continue|continuar|continua|continuem|next|següent|seguent|siguiente|próximo|proximo|seguir)\b/i,
      )
    },
  )

  it('Given the whole surface, should pre-select, pre-fill and default nothing', () => {
    const surface = renderSurface()

    for (const instance of surface.tree.root.findAll(() => true)) {
      const props = instance.props as Record<string, unknown>
      const state = (props.accessibilityState ?? {}) as Record<string, unknown>

      expect({
        selected: state.selected,
        checked: state.checked,
        value: props.value,
        defaultValue: props.defaultValue,
      }).toEqual({
        selected: undefined,
        checked: undefined,
        value: undefined,
        defaultValue: undefined,
      })
      expect(['radio', 'radiogroup', 'checkbox', 'switch']).not.toContain(
        props.accessibilityRole,
      )
    }
  })
})

describe('[IntroSurface] consent disclosure at narrow width', () => {
  it.each([...SUPPORTED_LOCALES])(
    'Given %s at 320dp and enlarged text, should keep all six lines readable in the scrolling column',
    (locale) => {
      const availableWidth = 320 - 2 * layout.screenGutter
      const keys = [
        'you.questions.terms.1',
        'you.questions.terms.2',
        'you.questions.terms.3',
        'you.questions.terms.4',
        'you.questions.terms.5',
        'you.questions.terms.6',
      ] as const
      const terms = keys.map((id) =>
        translate(
          { id, replace: { appName: 'Tides' } },
          locale,
        ),
      )

      expect(terms).toHaveLength(6)
      for (const fontScale of [1, 1.3, 2]) {
        for (const term of terms) {
          expect(bodyLines(term, typography.body.fontSize * fontScale, availableWidth)).toBeGreaterThan(0)
          for (const word of term.split(/\s+/)) {
            expect(bodyWidth(word, typography.body.fontSize * fontScale)).toBeLessThanOrEqual(
              availableWidth,
            )
          }
        }
      }

      const renderedTerms = renderSurface()
        .scroll()
        .findAllByType(hostType('Text'))
        .filter((text) => /^you\.questions\.terms\.[1-6]$/.test(String(text.props.children)))
      expect(renderedTerms).toHaveLength(6)
      expect(renderedTerms.every((text) => text.props.numberOfLines === undefined)).toBe(true)
    },
  )
})

describe('[IntroSurface] the act cannot cover the words it is about', () => {
  it.each(['intro-surface.tsx', 'styles.ts'])(
    'Given %s, should place the pair in the reading column rather than on a floating footer — the L36 defect is structural, and this is the structure that removes it',
    (file) => {
      expect(sourceOf(file)).not.toMatch(/position: 'absolute'|footerReserve/)
    },
  )

  it('Given the pair, should stand inside the scrolling column, so no scroll position can put a pill over the plain block', () => {
    const surface = renderSurface()
    const insideColumn = surface
      .scroll()
      .findAllByType(hostType('AnimatedPressable'))

    expect(insideColumn).toHaveLength(2)
    expect(surface.rootView().children.filter(isInstance).map(hostNameOf)).toEqual([
      'View',
      'ScrollView',
    ])
  })

  it('Given the reading order, should reach the act only after the last line of the plain block', () => {
    const surface = renderSurface()
    const ordered = surface
      .scroll()
      .findAll((instance) =>
        ['Text', 'AnimatedPressable'].includes(String(instance.type)),
      )
    const lastTermsIndex = ordered.findIndex(
      (instance) => instance.props.children === 'you.questions.terms.6',
    )
    const firstPillIndex = ordered.findIndex(
      (instance) => String(instance.type) === 'AnimatedPressable',
    )

    expect(lastTermsIndex).toBeGreaterThanOrEqual(0)
    expect(firstPillIndex).toBeGreaterThan(lastTermsIndex)
  })
})

describe('[IntroSurface] the body is never dimmed', () => {
  it.each(['intro-surface.tsx', 'styles.ts'])(
    'Given %s, should reach for no fade, falloff, scrim, gradient or opacity multiplier',
    (file) => {
      expect(sourceOf(file)).not.toMatch(
        /reading-line-opacity|use-reading-fades|useReadingFades|LinearGradient|MaskedView|BlurView|expo-blur|opacity/i,
      )
    },
  )

  it('Given the rendered body, should mount no gradient, mask, blur or fade of any kind', () => {
    const veils = renderSurface().tree.root.findAll(
      (instance) =>
        typeof instance.type === 'string' &&
        /gradient|mask|blur|scrim|fade/i.test(instance.type),
    )

    expect(veils).toEqual([])
  })

  it('Given every line of the body, should ink at the documented rungs and never at the placeholder rung', () => {
    const inks = renderSurface()
      .bodyTexts()
      .map((text) => flatStyle(text.props.style).color)

    expect(inks).not.toContain(colors.text.placeholder)
    expect(new Set(inks)).toEqual(
      new Set([colors.text.primary, colors.text.secondary]),
    )
  })
})

describe('[IntroSurface] composition and reading order', () => {
  it('Given the surface, should carry the title, every framing paragraph and every line of the plain block', () => {
    const keys = renderSurface()
      .bodyTexts()
      .map((text) => text.props.children)

    expect(keys).toEqual([
      'you.questions.intro.title',
      'you.questions.intro.body.1',
      'you.questions.intro.body.2',
      'you.questions.intro.body.3',
      'you.questions.terms.1',
      'you.questions.terms.2',
      'you.questions.terms.3',
      'you.questions.terms.4',
      'you.questions.terms.5',
      'you.questions.terms.6',
    ])
  })

  it('Given the Art. 9 line, should be on the surface the consent is pressed on — the ask is only informed where the disclosure is', () => {
    const keys = renderSurface()
      .bodyTexts()
      .map((text) => text.props.children)

    expect(keys).toContain('you.questions.terms.6')
    expect(renderSurface().pill('you.questions.intro.accept')).toBeDefined()
  })

  it('Given the title, should be the header the flow moves focus to', () => {
    const [title] = renderSurface().bodyTexts()

    expect(title?.props.accessibilityRole).toBe('header')
  })

  it('Given the title, should open on the same baseline as an item’s question, so the door becomes the first question', () => {
    const surface = renderSurface()
    const [title] = surface.bodyTexts()

    expect(flatStyle(surface.scroll().props.contentContainerStyle)).toMatchObject({
      paddingTop: spacing[13],
      paddingHorizontal: layout.screenGutter,
    })
    expect(flatStyle(title?.props.style)).toMatchObject({
      ...typography.title3,
      color: colors.text.primary,
    })
  })

  it('Given the framing and the plain block, should keep the prompt in Cormorant and every framing and agreed paragraph in DM Sans', () => {
    const families = renderSurface()
      .bodyTexts()
      .map((text) => flatStyle(text.props.style).fontFamily)

    expect(families.slice(0, 4)).toEqual([
      typography.title3.fontFamily,
      ...Array(3).fill(typography.body.fontFamily),
    ])
    expect(families.slice(4)).toEqual(Array(6).fill(typography.body.fontFamily))
  })

  it('Given the scrolling column, should clear the safe area beneath it and never bounce', () => {
    const scroll = renderSurface().scroll()

    expect(flatStyle(scroll.props.contentContainerStyle).paddingBottom).toBe(
      34 + spacing[14],
    )
    expect(scroll.props.bounces).toBe(false)
  })

  it('Given the chrome, should offer leaving rather than going back', () => {
    const surface = renderSurface()

    expect(surface.chrome().props.accessibilityLabel).toBe(
      'you.questions.leave.a11y',
    )

    act(() => {
      surface.chrome().props.onPress()
    })

    expect(onLeave).toHaveBeenCalledOnce()
  })

  it('Given the framing and the plain block, should carry no font-scale ceiling, so they grow and the surface scrolls', () => {
    const capped = renderSurface()
      .bodyTexts()
      .filter((text) => text.props.maxFontSizeMultiplier !== undefined)

    expect(capped).toEqual([])
  })

  it('Given the pill labels, should be the only text in the surface that is capped at 1.3', () => {
    const caps = renderSurface()
      .pillLabels()
      .map((label) => label.props.maxFontSizeMultiplier)

    expect(caps).toEqual([1.3, 1.3])
  })

  it('Given the sizes token group, should carry no reserve for a footer this surface does not have', () => {
    expect(sizes.questions).not.toHaveProperty('footerReserveDual')
  })
})
