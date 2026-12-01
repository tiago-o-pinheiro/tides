import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({ reduceMotion: true, sweeping: [] as boolean[] }))

const layoutAnimation = vi.hoisted(() => {
  const chain: Record<string, unknown> = {}
  chain.duration = () => chain
  chain.easing = () => chain
  return chain
})
vi.mock('react-native-reanimated', () => ({
  default: { Text: 'AnimatedText' },
  FadeIn: layoutAnimation,
  FadeOut: layoutAnimation,
}))
vi.mock('@tides/styleguide', () => ({ duration: {}, easing: {} }))
vi.mock('@tides/ui/theme', () => ({ useTheme: () => ({ scheme: 'dark' }) }))
vi.mock('../../../modules/language', () => ({ useTranslate: () => (key: string) => key }))
vi.mock('../../hooks/use-reduce-motion', () => ({ useReduceMotion: () => mocks.reduceMotion }))
vi.mock('./hooks/use-sweep-phase', () => ({
  useSweepPhase: (active: boolean) => {
    mocks.sweeping.push(active)
    return { value: 1 }
  },
}))
vi.mock('./sweep-chunk', () => ({ SweepChunk: () => null }))
vi.mock('./styles', () => ({ stylesFor: () => ({ line: { textAlign: 'center' }, lineStart: { textAlign: 'left' } }) }))

import { WaitLine } from './wait-line'

type WaitLineProps = Parameters<typeof WaitLine>[0]

const lineFor = (props: WaitLineProps) => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(WaitLine, props))
  })
  return renderer.root.findByType('AnimatedText' as never)
}

const labelFor = (reflectionsEnabled: boolean): string =>
  lineFor({ reflectionsEnabled }).props.accessibilityLabel

describe('[WaitLine] saved entry without an insight', () => {
  beforeEach(() => { mocks.reduceMotion = true; mocks.sweeping.length = 0 })

  it('Given AI is off, should confirm the save without promising a reflection', () => {
    expect(labelFor(false)).toBe('today.insight.off')
    expect(lineFor({ reflectionsEnabled: false, stage: 3 }).props.accessibilityLabel).toBe('today.insight.off')
  })

  it('Given AI is on, should keep the existing short and patient wait copy', () => {
    expect(labelFor(true)).toBe('today.insight.waiting')
  })

  it.each([
    [0, 'today.insight.waiting'],
    [1, 'today.insight.waiting.slow'],
    [2, 'today.insight.waiting.long'],
    [3, 'today.insight.waiting.rest'],
  ] as const)('Given stage %d, should say its own line', (stage, key) => {
    expect(lineFor({ reflectionsEnabled: true, stage }).props.accessibilityLabel).toBe(key)
  })

  it.each([
    [0, true],
    [1, true],
    [2, true],
    [3, false],
  ] as const)('Given stage %d and motion allowed, should sweep: %s', (stage, sweeps) => {
    mocks.reduceMotion = false
    lineFor({ reflectionsEnabled: true, stage })
    expect(mocks.sweeping.at(-1)).toBe(sweeps)
  })

  it('Given reduced motion, should never sweep at any stage', () => {
    for (const stage of [0, 1, 2, 3] as const) {
      lineFor({ reflectionsEnabled: true, stage })
      expect(mocks.sweeping.at(-1)).toBe(false)
    }
  })

  it('Given the offline state, should not sweep', () => {
    mocks.reduceMotion = false
    lineFor({ reflectionsEnabled: true, state: 'offline' })
    expect(mocks.sweeping.at(-1)).toBe(false)
  })
})

describe('[WaitLine] on the day page', () => {
  beforeEach(() => { mocks.reduceMotion = true; mocks.sweeping.length = 0 })

  it('Given the entry is only kept on the phone, should say the reading comes when the connection returns', () => {
    expect(lineFor({ reflectionsEnabled: true, state: 'offline' }).props.accessibilityLabel).toBe('day.reading.offline')
    expect(lineFor({ reflectionsEnabled: true, state: 'offline', stage: 3 }).props.accessibilityLabel).toBe('day.reading.offline')
  })

  it('Given the offline state, should hold the line still rather than sweep it', () => {
    const line = lineFor({ reflectionsEnabled: true, state: 'offline' })
    expect(line.props.children).toBe('day.reading.offline')
  })

  it('Given the slip, should sit the line at the start edge instead of the centre', () => {
    const style = lineFor({ reflectionsEnabled: true, align: 'start' }).props.style
    expect(Object.assign({}, ...style.filter(Boolean))).toMatchObject({ textAlign: 'left' })
  })

  it('Given no alignment, should keep the shipped centred line', () => {
    const style = lineFor({ reflectionsEnabled: true }).props.style
    expect(Object.assign({}, ...style.filter(Boolean))).toMatchObject({ textAlign: 'center' })
  })
})

describe('[WaitLine] type ceiling', () => {
  it('Given no ceiling, should keep the shipped 1.4 that Today budgets for', () => {
    expect(lineFor({ reflectionsEnabled: true }).props.maxFontSizeMultiplier).toBe(1.4)
  })

  it("Given the slip's ceiling, should take it", () => {
    expect(lineFor({ reflectionsEnabled: true, align: 'start', fontScaleCeiling: 2 }).props.maxFontSizeMultiplier).toBe(2)
  })
})
