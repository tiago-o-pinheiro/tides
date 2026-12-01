import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { sizes } from '@tides/styleguide'
import type { SkyContact } from '../lib/select-sky-contact'
import { selectSkyEyebrowKey } from '../lib/select-sky-eyebrow'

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
  impactAsync: vi.fn().mockResolvedValue(undefined),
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
  useTranslate: () => (id: string) => id,
  useLanguage: () => ({ language: 'en' }),
}))

import { ContactCard, type ContactFigure } from './contact-card'

const DETAIL = { title: 'A title', body: 'A body' }

const VENUS_IN_SCORPIO: SkyContact = {
  family: 'inner-planet-in-sign',
  planet: 'venus',
  sign: 'scorpio',
  windowEnd: null,
  exactAt: null,
}

const MOON_IN_SCORPIO: SkyContact = { family: 'moon-in-sign', sign: 'scorpio', exactAt: null }

const MERCURY_RX_IN_VIRGO: SkyContact = {
  family: 'mercury-retrograde',
  station: 'stationing-rx',
  sign: 'virgo',
  exactAt: null,
}

const MERCURY_RX_SIGNLESS: SkyContact = {
  family: 'mercury-retrograde',
  station: 'stationing-rx',
  sign: null,
  exactAt: null,
}

const ASPECT_TO_NATAL: SkyContact = {
  family: 'transit-aspect-to-natal',
  transitPlanet: 'venus',
  aspect: 'trine',
  target: { kind: 'planet', key: 'moon' },
  phase: 'applying',
  exactAt: null,
}

const LUNAR_EVENT_ON_NATAL: SkyContact = {
  family: 'lunar-event-on-natal',
  event: 'full',
  target: 'venus',
  exactAt: '2026-09-16T12:00:00.000Z',
}

const figuresOf = (
  contact: SkyContact,
  figure?: ContactFigure,
): readonly Record<string, unknown>[] => {
  let renderer: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    renderer = TestRenderer.create(
      createElement(ContactCard, {
        contact,
        detail: DETAIL,
        ...(figure !== undefined ? { figure } : {}),
      }),
    )
  })
  if (renderer === null) throw new Error('The contact card did not render')
  return (renderer as TestRenderer.ReactTestRenderer).root
    .findAllByType('ConstellationField' as never)
    .map((node) => node.props as Record<string, unknown>)
}

describe('[ContactCard] the figure pictures the sign the row already names', () => {
  it.each([
    ['an inner planet in a sign', VENUS_IN_SCORPIO, 'scorpio'],
    ['Mercury retrograde in a known sign', MERCURY_RX_IN_VIRGO, 'virgo'],
  ])('Given %s, should draw that sign s asterism', (_name, contact, sign) => {
    const figures = figuresOf(contact as SkyContact)
    expect(figures).toHaveLength(1)
    expect(figures[0]?.sign).toBe(sign)
  })

  it.each([
    ['Mercury retrograde with no sign on the wire', MERCURY_RX_SIGNLESS],
    ['a transit aspect to a natal body', ASPECT_TO_NATAL],
    ['a lunation on a natal body', LUNAR_EVENT_ON_NATAL],
  ])('Given %s, should leave the corner empty rather than invent an asterism', (_name, contact) => {
    expect(figuresOf(contact as SkyContact)).toHaveLength(0)
  })
})

describe('[ContactCard] the Moon never reaches this card', () => {
  it('Given the Moon in a sign, should render no card at all — it has no kind-eyebrow', () => {
    expect(selectSkyEyebrowKey(MOON_IN_SCORPIO)).toBeNull()
    expect(figuresOf(MOON_IN_SCORPIO)).toHaveLength(0)
  })
})

describe('[ContactCard] the two-step cascade', () => {
  it('Given the lead row, should draw the brighter, larger register', () => {
    expect(figuresOf(VENUS_IN_SCORPIO, 'lead')[0]).toMatchObject(
      sizes.almanac.constellation.lead,
    )
  })

  it('Given any other row, should draw the ambient register', () => {
    expect(figuresOf(VENUS_IN_SCORPIO, 'ambient')[0]).toMatchObject(
      sizes.almanac.constellation.ambient,
    )
  })

  it('Given no figure at all, should default to ambient rather than to the lead', () => {
    expect(figuresOf(VENUS_IN_SCORPIO)[0]).toMatchObject(sizes.almanac.constellation.ambient)
  })

  it('should anchor the figure flush to the plate s own corner', () => {
    expect(figuresOf(VENUS_IN_SCORPIO)[0]?.anchor).toEqual(sizes.almanac.constellation.anchor)
  })
})
