import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act, type ReactTestRenderer } from 'react-test-renderer'
import { type LayoutChangeEvent } from 'react-native'
import { FOOTER_PADDING_TOP } from '../sheet-layout'
import { useComposerHazeClearance } from './use-composer-haze-clearance'

const mocks = vi.hoisted(() => ({ useHazeClearance: vi.fn<(clearance: number | null) => void>() }))

vi.mock('react-native', () => ({ Platform: { OS: 'android' } }))
vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (progress: number) => progress } }))
vi.mock('../../../../../common/components', () => ({ useHazeClearance: mocks.useHazeClearance }))

let onFooterLayout: ((event: LayoutChangeEvent) => void) | null = null

const NAVIGATION_INSET = 24

const Probe = ({ keyboardHeight }: { keyboardHeight: number }) => {
  onFooterLayout = useComposerHazeClearance(keyboardHeight, NAVIGATION_INSET)
  return null
}

const layoutOf = (height: number) =>
  ({ nativeEvent: { layout: { x: 0, y: 0, width: 390, height } } }) as LayoutChangeEvent

const namedClearance = () => mocks.useHazeClearance.mock.calls.at(-1)?.[0]

const render = (keyboardHeight: number): ReactTestRenderer => {
  let renderer: ReactTestRenderer | null = null
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, { keyboardHeight }))
  })
  return renderer!
}

describe('[useComposerHazeClearance]', () => {
  beforeEach(() => {
    mocks.useHazeClearance.mockClear()
    onFooterLayout = null
  })

  it('Given the footer has not laid out and the keyboard is down, should name no chrome', () => {
    render(0)

    expect(namedClearance()).toBeNull()
  })

  it('Given the footer lays out, should name the top of its button, not of its breathing room', () => {
    render(0)

    act(() => onFooterLayout!(layoutOf(118)))

    expect(namedClearance()).toBe(118 - FOOTER_PADDING_TOP)
  })

  it('Given the keyboard is up on Android, should name the keyboard edge, the navigation inset added back', () => {
    const renderer = render(0)
    act(() => onFooterLayout!(layoutOf(118)))

    act(() => renderer.update(createElement(Probe, { keyboardHeight: 300 })))

    expect(namedClearance()).toBe(300 + NAVIGATION_INSET)
  })

  it('Given the keyboard goes down again, should return to the measured footer', () => {
    const renderer = render(300)
    act(() => onFooterLayout!(layoutOf(118)))

    act(() => renderer.update(createElement(Probe, { keyboardHeight: 0 })))

    expect(namedClearance()).toBe(118 - FOOTER_PADDING_TOP)
  })
})
