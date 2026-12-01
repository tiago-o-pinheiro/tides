import { describe, expect, it } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { useShrinkStep } from './use-shrink-step'

const STEPS = [44, 40, 36] as const
const LEADING_RATIO = 1.455
const TARGET_LINES = 10
const HARD_MAX_LINES = 12

type Latest = ReturnType<typeof useShrinkStep>

let latest: Latest | null = null

const Host = ({
  content,
  targetLines = TARGET_LINES,
  hardMaxLines = HARD_MAX_LINES,
}: {
  content: string
  targetLines?: number
  hardMaxLines?: number
}) => {
  latest = useShrinkStep({
    content,
    steps: STEPS,
    leadingRatio: LEADING_RATIO,
    targetLines,
    hardMaxLines,
  })
  return null
}

const layoutEventWithLines = (lineCount: number): Parameters<Latest['handleTextLayout']>[0] =>
  ({
    nativeEvent: { lines: Array.from({ length: lineCount }, () => ({})) },
  }) as unknown as Parameters<Latest['handleTextLayout']>[0]

describe('[useShrinkStep]', () => {
  it('Given a first measurement that already fits the target, should settle at the initial step and expose the hard clamp', () => {
    act(() => {
      TestRenderer.create(createElement(Host, { content: 'a short title' }))
    })

    act(() => {
      latest?.handleTextLayout(layoutEventWithLines(3))
    })

    expect(latest?.fontSize).toBe(STEPS[0])
    expect(latest?.numberOfLines).toBe(HARD_MAX_LINES)
  })

  it('Given a first measurement that overflows the target, should step the font size down on the next pass', () => {
    act(() => {
      TestRenderer.create(createElement(Host, { content: 'a very long paragraph' }))
    })

    act(() => {
      latest?.handleTextLayout(layoutEventWithLines(14))
    })
    expect(latest?.fontSize).toBe(STEPS[1])
    expect(latest?.numberOfLines).toBeUndefined()

    act(() => {
      latest?.handleTextLayout(layoutEventWithLines(9))
    })
    expect(latest?.fontSize).toBe(STEPS[1])
    expect(latest?.numberOfLines).toBe(HARD_MAX_LINES)
  })

  it('Given the leading ratio, should round the line height from the currently active step', () => {
    act(() => {
      TestRenderer.create(createElement(Host, { content: 'a short title' }))
    })

    act(() => {
      latest?.handleTextLayout(layoutEventWithLines(3))
    })

    expect(latest?.lineHeight).toBe(Math.round(STEPS[0] * LEADING_RATIO))
  })

  it('Given content that changes after the ladder has settled, should re-arm the ladder rather than hard-clamping the new text at the old step', () => {
    let renderer: TestRenderer.ReactTestRenderer | undefined
    act(() => {
      renderer = TestRenderer.create(createElement(Host, { content: 'english body' }))
    })

    act(() => {
      latest?.handleTextLayout(layoutEventWithLines(14))
    })
    act(() => {
      latest?.handleTextLayout(layoutEventWithLines(9))
    })
    expect(latest?.fontSize).toBe(STEPS[1])
    expect(latest?.numberOfLines).toBe(HARD_MAX_LINES)

    act(() => {
      renderer?.update(createElement(Host, { content: 'un párrafo en español, más largo' }))
    })

    expect(latest?.fontSize).toBe(STEPS[0])
    expect(latest?.numberOfLines).toBeUndefined()

    act(() => {
      latest?.handleTextLayout(layoutEventWithLines(8))
    })
    expect(latest?.fontSize).toBe(STEPS[0])
    expect(latest?.numberOfLines).toBe(HARD_MAX_LINES)
  })

  it('Given an empty measured string, should settle immediately without ever needing onTextLayout to fire', () => {
    act(() => {
      TestRenderer.create(createElement(Host, { content: '' }))
    })

    expect(latest?.numberOfLines).toBe(HARD_MAX_LINES)
    expect(latest?.fontSize).toBe(STEPS[0])
  })

  it('Given a whitespace-only measured string, should also settle immediately', () => {
    act(() => {
      TestRenderer.create(createElement(Host, { content: '   ' }))
    })

    expect(latest?.numberOfLines).toBe(HARD_MAX_LINES)
  })

  it('Given content that changes from non-empty to empty, should settle again rather than staying parked mid-ladder', () => {
    let renderer: TestRenderer.ReactTestRenderer | undefined
    act(() => {
      renderer = TestRenderer.create(createElement(Host, { content: 'a very long paragraph' }))
    })

    act(() => {
      latest?.handleTextLayout(layoutEventWithLines(14))
    })
    expect(latest?.numberOfLines).toBeUndefined()

    act(() => {
      renderer?.update(createElement(Host, { content: '' }))
    })

    expect(latest?.numberOfLines).toBe(HARD_MAX_LINES)
  })
})
