import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { layout } from '@tides/styleguide'

vi.mock('@tides/ui', () => ({
  Button: (props: Record<string, unknown>) => createElement('Button', props),
}))

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    Pressable: mockPrimitive('Pressable'),
    Text: mockPrimitive('Text'),
    TextInput: mockPrimitive('TextInput'),
    View: mockPrimitive('View'),
    StyleSheet: { create: (styles: unknown) => styles },
  }
})

vi.mock('react-native-reanimated', () => ({
  default: {
    View: (props: Record<string, unknown>) =>
      createElement('AnimatedView', props, (props as { children?: unknown }).children as never),
  },
  Easing: { bezier: () => (t: number) => t },
}))

vi.mock('../../../../../common/hooks/use-press-fade', () => ({
  usePressFade: () => ({ style: {}, onPressIn: vi.fn(), onPressOut: vi.fn() }),
}))

vi.mock('../../../../onboarding/components/onboarding.theme', () => ({
  useOnbTheme: () => ({
    ink: '#ink',
    inkSecondary: '#ink2',
    inkTertiary: '#ink3',
    hairline: '#hair',
    placeholder: '#ph',
  }),
}))

vi.mock('../../hooks/use-birth-place-picker', () => ({}))

vi.mock('../../../../../common/components', () => ({}))

vi.mock('../../../../onboarding/components/location-selected-pill', () => ({
  LocationSelectedPill: (props: Record<string, unknown>) =>
    createElement('LocationSelectedPill', props),
}))

vi.mock('../location-glyph', () => ({
  LocationGlyph: (props: Record<string, unknown>) => createElement('LocationGlyph', props),
}))

import { PlaceSearch, type PlaceSearchProps } from './place-search'

type Picker = PlaceSearchProps['picker']

const pickerFor = (phase: 'idle' | 'expanded' | 'selected' | 'denied'): Picker =>
  ({
    phase,
    query: '',
    results: [],
    selected:
      phase === 'selected' ? { city: 'Barcelona', country: 'Spain', lat: 0, lng: 0 } : null,
    setQuery: vi.fn(),
    expandSearch: vi.fn(),
    pickResult: vi.fn(),
    useDeviceLocation: vi.fn(),
  }) as unknown as Picker

const clusterStyleFor = (phase: 'idle' | 'expanded' | 'selected' | 'denied') => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(PlaceSearch, {
        picker: pickerFor(phase),
        primaryLabel: 'I was born here',
        searchLabel: 'Search a city',
        searchPlaceholder: 'City',
        deniedNote: 'Location is off',
      }),
    )
  })
  return renderer!.root.findAllByType('View' as never)[0]!.props.style as Record<string, unknown>
}

describe('[PlaceSearch]', () => {
  it('Given any parent, should stretch to the container measure so a centring parent cannot shrink-wrap it to the city name', () => {
    expect(clusterStyleFor('idle').alignSelf).toBe('stretch')
  })

  it('Given the cluster, should carry the shared screen gutter so it lands on the same measure as the footer buttons', () => {
    expect(clusterStyleFor('idle').paddingHorizontal).toBe(layout.screenGutter)
  })

  it('Given a selected city, should keep the same stretched measure it had while idle', () => {
    expect(clusterStyleFor('selected')).toEqual(clusterStyleFor('idle'))
  })
})
