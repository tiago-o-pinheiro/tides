/**
 * Today never scrolls, so the day line lives in a block reserved before its sentence is
 * known. Fabric Android scales `lineHeight` by the raw OS font scale while capping
 * `fontSize` at `maxFontSizeMultiplier`; iOS caps both. This asserts the two platforms
 * land on the same rendered leading up to 200 %, and that the reserve holds both lines.
 */
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { describe, expect, it, vi } from 'vitest'
import {
  cappedLineHeight,
  renderedLineHeightScale,
  SKY_NOTE_FONT_SCALE_CEILING,
  SKY_NOTE_LINES,
  skyNoteIsCompact,
  skyNoteLineHeight,
  sizes,
  spacing,
  typography,
  type LineHeightPlatform,
} from '@tides/styleguide'
import { skyNoteBlockHeight, skyNoteCappedFontScale } from '../sky-note/lib/sky-note-reserve'

const mocks = vi.hoisted(() => ({
  os: 'android' as LineHeightPlatform,
  width: 393,
  height: 800,
  fontScale: 1,
  firstOpenToday: false as boolean | null,
}))

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: mockPrimitive('View'),
    StyleSheet: { create: (style: unknown) => style },
    Platform: {
      get OS() {
        return mocks.os
      },
    },
    useWindowDimensions: () => ({
      width: mocks.width,
      height: mocks.height,
      scale: 3,
      fontScale: mocks.fontScale,
    }),
  }
})

vi.mock('react-native-reanimated', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  const keyframe: Record<string, unknown> = {}
  for (const method of ['duration', 'easing', 'delay']) {
    keyframe[method] = () => keyframe
  }
  return {
    default: { Text: mockPrimitive('AnimatedText') },
    FadeIn: keyframe,
    FadeOut: keyframe,
    Easing: {
      bezier: () => (t: number) => t,
      inOut: (fn: unknown) => fn,
      out: (fn: unknown) => fn,
      cubic: (t: number) => t,
    },
  }
})

vi.mock('../../../../common/hooks/use-reduce-motion', () => ({ useReduceMotion: () => true }))
vi.mock('./hooks/use-day-line-reveal', () => ({ useDayLineReveal: () => mocks.firstOpenToday }))
vi.mock('@tides/ui', () => ({
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
}))

const { DayLine } = await import('./day-line')

const PLATFORMS: readonly LineHeightPlatform[] = ['android', 'ios']
const FONT_SCALES = [1, 1.15, 1.3, 1.5, 1.6, 1.8, 2.0] as const
const WINDOW_WIDTHS = [320, 360, 390, 411] as const
const WINDOW_HEIGHTS = [600, 844] as const

const flatten = (style: unknown): Record<string, unknown> =>
  (Array.isArray(style) ? style : [style])
    .filter(Boolean)
    .reduce<Record<string, unknown>>(
      (merged, layer) => ({ ...merged, ...(layer as Record<string, unknown>) }),
      {},
    )

const renderDayLine = (
  platform: LineHeightPlatform,
  width: number,
  height: number,
  fontScale: number,
  text = 'Ayer escribiste: «Hacía días que no me reía tanto.»',
) => {
  mocks.os = platform
  mocks.width = width
  mocks.height = height
  mocks.fontScale = fontScale

  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(DayLine, {
      text, eventKey: 'k',
      action: { label: 'soltar', accessibilityLabel: 'Soltar las actas', onPress: () => {} },
    }))
  })
  const container = tree.root.find((node) => String(node.type) === 'View')
  const line = tree.root.find((node) => String(node.type) === 'AnimatedText')
  const action = tree.root.findAll((node) => String(node.type) === 'QuietAction')[0]
  const rendered = {
    blockHeight: flatten(container.props.style).height as number,
    containerStyle: flatten(container.props.style),
    styleLineHeight: flatten(line.props.style).lineHeight as number,
    lineProps: line.props as Record<string, unknown>,
    textStyle: flatten(line.props.style),
    actionStyle: action ? tree.root.findAll((node) => String(node.type) === 'View')
      .map((node) => flatten(node.props.style)).find((style) => style.minWidth === sizes.touchTarget.min) : null,
    actionProps: action?.props,
  }
  act(() => tree.unmount())
  return rendered
}

const cases = PLATFORMS.flatMap((platform) =>
  WINDOW_WIDTHS.flatMap((width) =>
    WINDOW_HEIGHTS.flatMap((height) =>
      FONT_SCALES.map((fontScale) => ({
        key: `${platform} ${width}x${height} @ ${fontScale.toFixed(2)}`,
        platform,
        width,
        height,
        fontScale,
      })),
    ),
  ),
)

const renderedLeading = (
  platform: LineHeightPlatform,
  styleLineHeight: number,
  fontScale: number,
): number =>
  styleLineHeight * renderedLineHeightScale(platform, fontScale, SKY_NOTE_FONT_SCALE_CEILING)

const intendedLeading = (width: number, height: number, fontScale: number): number => {
  const capped = skyNoteCappedFontScale(fontScale)
  return skyNoteLineHeight(width, height, capped) * capped
}

describe('[day-line height budget]', () => {
  it('Given the two platforms disagree about capping a line box, should render the same leading on both up to 200 %', () => {
    const divergent = cases
      .filter(({ platform, width, height, fontScale }) => {
        const { styleLineHeight } = renderDayLine(platform, width, height, fontScale)
        return (
          Math.abs(
            renderedLeading(platform, styleLineHeight, fontScale) -
              intendedLeading(width, height, fontScale),
          ) > 1e-9
        )
      })
      .map(({ key }) => key)

    expect(divergent).toEqual([])
  })

  it('Given the block is reserved before the line is known, should hold both clamped lines at every scale', () => {
    const short = cases
      .filter(({ platform, width, height, fontScale }) => {
        const { blockHeight, styleLineHeight } = renderDayLine(platform, width, height, fontScale)
        return (
          blockHeight <
          SKY_NOTE_LINES * renderedLeading(platform, styleLineHeight, fontScale) - 1e-9
        )
      })
      .map(({ key }) => key)

    expect(short).toEqual([])
  })

  it('Given the reserve and the component each pick a type size, should never pick different ones', () => {
    const disagreeing = cases
      .filter(({ platform, width, height, fontScale }) => {
        const { styleLineHeight } = renderDayLine(platform, width, height, fontScale)
        const capped = skyNoteCappedFontScale(fontScale)
        const componentBase = skyNoteIsCompact(width, height, capped)
          ? typography.skyNoteCompact.lineHeight
          : typography.voiceSmall.lineHeight
        const expected = cappedLineHeight(
          componentBase,
          fontScale,
          SKY_NOTE_FONT_SCALE_CEILING,
          platform === 'android',
        )
        return Math.abs(styleLineHeight - expected) > 1e-9
      })
      .map(({ key }) => key)

    expect(disagreeing).toEqual([])
  })

  it('Given the block height is what the orb budgets for, should be exactly what the component reserves', () => {
    const drifting = cases
      .filter(({ platform, width, height, fontScale }) => {
        const { blockHeight } = renderDayLine(platform, width, height, fontScale)
        return blockHeight !== skyNoteBlockHeight(width, height, fontScale)
      })
      .map(({ key }) => key)

    expect(drifting).toEqual([])
  })

  it('Given a sentence of any length, should clamp it to two lines with a tail ellipsis at the type ceiling', () => {
    const { lineProps } = renderDayLine('android', 320, 600, 2, 'palabra '.repeat(200))

    expect(lineProps.numberOfLines).toBe(SKY_NOTE_LINES)
    expect(lineProps.ellipsizeMode).toBe('tail')
    expect(lineProps.maxFontSizeMultiplier).toBe(SKY_NOTE_FONT_SCALE_CEILING)
  })

  it('fits the 44 pt action into the first row and existing margin at every scale, including compact normal type and 200 %', () => {
    for (const { platform, width, height, fontScale } of cases) {
      const { blockHeight, actionStyle, containerStyle, textStyle, actionProps } = renderDayLine(platform, width, height, fontScale)
      expect(actionStyle?.height).toBe(sizes.touchTarget.min)
      expect(actionStyle?.minWidth).toBe(sizes.touchTarget.min)
      const top = actionStyle?.marginTop as number
      expect(top).toBe(((textStyle.lineHeight as number) - sizes.touchTarget.min) / 2)
      expect(top).toBeGreaterThanOrEqual(-spacing[4])
      expect(top + sizes.touchTarget.min).toBeLessThanOrEqual(blockHeight)
      expect(containerStyle.flexDirection).toBe('row')
      expect(containerStyle.gap).toBe(spacing[2])
      expect(containerStyle.overflow).not.toBe('hidden')
      expect(textStyle).toMatchObject({ flex: 1, minWidth: 0, overflow: 'hidden' })
      expect(actionProps).toMatchObject({ scale: 'chrome', accessibilityLabel: 'Soltar las actas' })
    }
  })

  it('Given the moon glyph is gone, should start the line at the gutter with no indent', () => {
    const { containerStyle } = renderDayLine('ios', 390, 844, 1)

    expect(containerStyle.marginLeft).toBeUndefined()
  })

  it('Given the daily reveal has not resolved, should keep the block and show nothing yet', () => {
    mocks.firstOpenToday = null

    const { blockHeight, lineProps, actionStyle } = renderDayLine('ios', 390, 844, 1)

    expect(lineProps.children).toBe('')
    expect(blockHeight).toBe(skyNoteBlockHeight(390, 844, 1))
    expect(actionStyle).toBeNull()
    mocks.firstOpenToday = false
  })

  it('drops immediately through the action without a confirmation step', () => {
    const onPress = vi.fn()
    let tree!: TestRenderer.ReactTestRenderer
    act(() => {
      tree = TestRenderer.create(createElement(DayLine, {
        text: 'Lo que quedó abierto: «las actas».', eventKey: 'open:t1',
        action: { label: 'soltar', accessibilityLabel: 'Soltar las actas', onPress },
      }))
    })
    tree.root.find((node) => String(node.type) === 'QuietAction').props.onPress()
    expect(onPress).toHaveBeenCalledTimes(1)
    act(() => tree.unmount())
  })
})
