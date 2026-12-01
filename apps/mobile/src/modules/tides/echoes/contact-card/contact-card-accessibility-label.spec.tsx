import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import {
  SUPPORTED_LOCALES,
  translate,
  type Interpolation,
  type SupportedLocale,
  type TranslationKey,
} from '@tides/translations'
import { monthWithConnectiveKey } from '../../lib/month-key'
import { reusedCatalogLine } from '../lib/reused-catalog-line'
import type { SkyContact } from '../lib/select-sky-contact'

const localeState = vi.hoisted(() => ({ current: 'en' as SupportedLocale }))
const haptics = vi.hoisted(() => ({ impactAsync: vi.fn().mockResolvedValue(undefined) }))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    View: primitive('View'),
    Pressable: primitive('Pressable'),
    Text: primitive('Text'),
    StyleSheet: { create: (value: unknown) => value },
    Platform: { OS: 'ios' },
  }
})

vi.mock('react-native-reanimated', () => ({
  default: { View: (props: Record<string, unknown>) => createElement('AnimatedView', props) },
  Easing: { bezier: () => (progress: number) => progress },
  interpolateColor: (_value: number, _input: number[], output: string[]) => output[0],
  useAnimatedStyle: (factory: () => unknown) => factory(),
  useSharedValue: (value: number) => ({ value }),
  withTiming: (value: number) => value,
}))

vi.mock('expo-haptics', () => ({
  ImpactFeedbackStyle: { Light: 'light' },
  impactAsync: haptics.impactAsync,
}))

vi.mock('@tides/ui', () => ({
  Glyph: (props: Record<string, unknown>) => createElement('Glyph', props),
}))

vi.mock('../../../../common/components', () => ({
  PopupSheet: (props: Record<string, unknown>) => createElement('PopupSheet', props),
}))

vi.mock('../../components/constellation-field', () => ({
  ConstellationField: (props: Record<string, unknown>) =>
    createElement('ConstellationField', props),
}))

vi.mock('../../../../common/hooks/use-reduce-motion', () => ({
  useReduceMotion: () => false,
}))

vi.mock('../../../language', () => ({
  useTranslate:
    () =>
    (id: string, replace?: Record<string, string>) =>
      translate(
        { id: id as never, ...(replace !== undefined ? { replace } : {}) },
        localeState.current,
      ),
  useLanguage: () => ({ language: localeState.current }),
}))

import { ContactCard } from './contact-card'

const TWO_BODY_CONTACT: SkyContact = {
  family: 'transit-aspect-to-natal',
  transitPlanet: 'venus',
  aspect: 'trine',
  target: { kind: 'planet', key: 'moon' },
  phase: 'applying',
  exactAt: null,
}

const PASSAGE_WINDOW_END = '2026-10-25T12:00:00.000Z'
const A_DAY_INSIDE_THE_FAR_WINDOW = '2026-09-16T12:00:00.000Z'

const DATED_CONTACT: SkyContact = {
  family: 'inner-planet-in-sign',
  planet: 'venus',
  sign: 'scorpio',
  windowEnd: PASSAGE_WINDOW_END,
  exactAt: null,
}

const SINGLE_BODY_CONTACT: SkyContact = {
  family: 'mercury-retrograde',
  station: 'stationing-rx',
  sign: null,
  exactAt: null,
}

const DETAIL = {
  title: 'Venus is flowing with your Moon',
  body: 'This is the complete server-authored interpretation, kept unchanged for the popup.',
}

const composedLabelFor = (contact: SkyContact, locale: SupportedLocale): string => {
  localeState.current = locale
  let renderer: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    renderer = TestRenderer.create(createElement(ContactCard, { contact, detail: DETAIL }))
  })
  if (renderer === null) throw new Error('The contact card did not render')
  const group = (renderer as TestRenderer.ReactTestRenderer).root.findAll(
    (node) => node.props.accessible === true,
  )[0]
  const label = group?.props.accessibilityLabel
  if (typeof label !== 'string') throw new Error(`no accessibilityLabel composed for ${locale}`)
  return label
}

/**
 * The label is asserted as a composition, never as a sentence: `[eyebrow,
 * identity.spoken, date, body]` joined by `LABEL_JOIN`, each part sourced from
 * the catalog the card itself reads. A verbatim expectation would pin whichever
 * copy pass happens to be in the tree and would go red on a translation edit
 * that changed nothing about the card.
 */
const LABEL_JOIN = '. '

const ASPECT_WORD_KEYS: readonly TranslationKey[] = [
  'astro.aspect.conjunction',
  'astro.aspect.opposition',
  'astro.aspect.trine',
  'astro.aspect.square',
  'astro.aspect.sextile',
]

const localized =
  (locale: SupportedLocale) =>
  (id: TranslationKey, replace?: Interpolation): string =>
    translate({ id, ...(replace !== undefined ? { replace } : {}) }, locale)

const catalogLineOf = (templateId: string, locale: SupportedLocale): string => {
  const line = reusedCatalogLine(templateId, locale)
  if (line === null) throw new Error(`the catalog holds no line for ${templateId} :: ${locale}`)
  return line
}

const twoBodyParts = (locale: SupportedLocale): readonly string[] => {
  const tr = localized(locale)
  return [
    tr('notice.sky.eyebrow.aspect'),
    `${tr('astro.planet.venus')} ${tr('astro.aspect.trine')} ${tr('astro.planet.moon')}`,
    tr('notice.sky.contact.aspect.trine.applying.v1'),
  ]
}

const singleBodyParts = (locale: SupportedLocale): readonly string[] => {
  const tr = localized(locale)
  return [
    tr('notice.sky.eyebrow.turning'),
    `${tr('astro.planet.mercury')} ${tr('astro.motion.retrograde')}`,
    catalogLineOf('mercury-retrograde-stationing-rx', locale),
  ]
}

const datedParts = (locale: SupportedLocale): readonly string[] => {
  const tr = localized(locale)
  const end = new Date(PASSAGE_WINDOW_END)
  return [
    tr('notice.sky.eyebrow.passage'),
    `${tr('astro.planet.venus')} ${tr('astro.sign.scorpio')}`,
    tr('notice.sky.date.until.far', {
      day: String(end.getDate()),
      month: tr(monthWithConnectiveKey(end.getMonth())),
    }),
    catalogLineOf('inner-planet-venus-in-scorpio', locale),
  ]
}

const expectComposedOf = (label: string, parts: readonly string[]): void => {
  for (const part of parts) expect(part.length).toBeGreaterThan(0)
  expect(label).toBe(parts.join(LABEL_JOIN))
  expect(label).not.toMatch(/\b(astro|notice)\.[a-z.-]+\b/)
  expect(label).not.toMatch(/\$\{/)
  expect(label).not.toMatch(/\.\s*\./)
  expect(label).not.toMatch(/undefined|\[object/i)
}

const insideTheFarWindow = (read: () => void): void => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(A_DAY_INSIDE_THE_FAR_WINDOW))
  try {
    read()
  } finally {
    vi.useRealTimers()
  }
}

describe('[ContactCard] accessibility label — real translations', () => {
  it.each(SUPPORTED_LOCALES)(
    'Given a two-body aspect contact in %s, should compose the eyebrow, the spoken identity and the sentence in that order',
    (locale) => {
      expectComposedOf(composedLabelFor(TWO_BODY_CONTACT, locale), twoBodyParts(locale))
    },
  )

  it.each(SUPPORTED_LOCALES)(
    'Given a two-body aspect contact in %s, should speak the aspect word its middle glyph only draws',
    (locale) => {
      const spoken = composedLabelFor(TWO_BODY_CONTACT, locale).split(LABEL_JOIN)[1]
      expect(spoken).toContain(localized(locale)('astro.aspect.trine'))
    },
  )

  it.each(SUPPORTED_LOCALES)(
    'Given a single-body contact with no second body in %s, should compose planet and sentence, with no aspect word',
    (locale) => {
      const label = composedLabelFor(SINGLE_BODY_CONTACT, locale)
      expectComposedOf(label, singleBodyParts(locale))

      const spoken = label.split(LABEL_JOIN)[1] ?? ''
      expect(spoken).toContain(localized(locale)('astro.motion.retrograde'))
      for (const key of ASPECT_WORD_KEYS) {
        expect(spoken).not.toContain(localized(locale)(key))
      }
    },
  )
})

describe('[ContactCard] the date follows the name, in the label as on the plate', () => {
  it.each(SUPPORTED_LOCALES)(
    'Given a passage ending beyond the bare-numeral window in %s, should name its month and speak after the planet',
    (locale) => {
      insideTheFarWindow(() => {
        expectComposedOf(composedLabelFor(DATED_CONTACT, locale), datedParts(locale))
      })
    },
  )

  it.each(SUPPORTED_LOCALES)(
    'Given the same passage in %s, should place the date after the planet and before the sentence',
    (locale) => {
      insideTheFarWindow(() => {
        const label = composedLabelFor(DATED_CONTACT, locale)
        const [, spoken, date, body] = datedParts(locale)

        expect(label.indexOf(spoken!)).toBeGreaterThanOrEqual(0)
        expect(label.indexOf(spoken!)).toBeLessThan(label.indexOf(date!))
        expect(label.indexOf(date!)).toBeLessThan(label.indexOf(body!))
      })
    },
  )
})

describe('[ContactCard] the real aspect glyph, never a middot', () => {
  it('Given a two-body contact, should draw the planet glyph and the aspect glyph, and let neither reach the label', () => {
    localeState.current = 'en'
    let renderer: TestRenderer.ReactTestRenderer | null = null
    act(() => {
      renderer = TestRenderer.create(
        createElement(ContactCard, { contact: TWO_BODY_CONTACT, detail: DETAIL }),
      )
    })
    const glyphs = (renderer as unknown as TestRenderer.ReactTestRenderer).root
      .findAllByType('Glyph' as never)
      .map((node) => node.props.name)

    expect(glyphs).toEqual(['venus', 'trine'])
  })

  it('Given a contact with no second body, should still draw its middle glyph', () => {
    localeState.current = 'en'
    let renderer: TestRenderer.ReactTestRenderer | null = null
    act(() => {
      renderer = TestRenderer.create(
        createElement(ContactCard, { contact: SINGLE_BODY_CONTACT, detail: DETAIL }),
      )
    })
    const glyphs = (renderer as unknown as TestRenderer.ReactTestRenderer).root
      .findAllByType('Glyph' as never)
      .map((node) => node.props.name)

    expect(glyphs).toEqual(['mercury', 'retrograde'])
  })
})

describe('[ContactCard] full reading', () => {
  it('Given a card press, should open the shared popup with the server title and body unchanged', () => {
    localeState.current = 'en'
    haptics.impactAsync.mockClear()
    let renderer: TestRenderer.ReactTestRenderer | null = null
    act(() => {
      renderer = TestRenderer.create(
        createElement(ContactCard, { contact: TWO_BODY_CONTACT, detail: DETAIL }),
      )
    })
    if (renderer === null) throw new Error('The contact card did not render')
    const root = (renderer as TestRenderer.ReactTestRenderer).root

    expect(root.findByType('Pressable' as never).props.accessibilityRole).toBe('button')
    expect(root.findByType('Pressable' as never).props.accessibilityHint).toBe(
      'Opens the full reading.',
    )
    expect(root.findByType('PopupSheet' as never).props.visible).toBe(false)

    act(() => {
      root.findByType('Pressable' as never).props.onPress()
    })

    const popup = root.findByType('PopupSheet' as never)
    expect(popup.props.visible).toBe(true)
    expect(popup.props.title).toBe(DETAIL.title)
    expect(popup.props.body).toBe(DETAIL.body)
    expect(popup.props.closeA11yLabel).toBe('Close')
    expect(popup.props.onClose).toBeTypeOf('function')
    expect(haptics.impactAsync).toHaveBeenCalledWith('light')
  })
})
