import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('react-native', () => ({}))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t, inOut: (fn: unknown) => fn },
  useSharedValue: (initial: unknown) => ({ value: initial }),
  useDerivedValue: (fn: () => unknown) => ({ value: fn() }),
  useAnimatedScrollHandler: () => () => {},
  useAnimatedReaction: () => {},
  withTiming: (toValue: unknown) => toValue,
}))

import { useReadingFadesMulti } from './use-reading-fades-multi'

const BAND_BLOCK = 'clause-one'
const LINE_HEIGHT = 27

type Api = ReturnType<typeof useReadingFadesMulti>

const renderHook = () => {
  const captured: { current: Api | null } = { current: null }
  const Probe = () => {
    captured.current = useReadingFadesMulti({
      atTop: { value: true } as never,
      reduceMotion: false,
      bandBlockId: BAND_BLOCK,
    })
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return captured
}

const layout = (api: Api, blockId: string, y: number): void => {
  act(() => {
    api.handleBlockLayout(blockId)({
      nativeEvent: { layout: { y, x: 0, width: 320, height: 0 } },
    } as never)
  })
}

const textLayout = (
  api: Api,
  blockId: string,
  texts: readonly string[],
  height = LINE_HEIGHT,
): void => {
  act(() => {
    api.handleTextLayout(blockId)({
      nativeEvent: {
        lines: texts.map((text, index) => ({
          text,
          x: 0,
          y: index * height,
          width: 320,
          height,
        })),
      },
    } as never)
  })
}

describe('[useReadingFadesMulti]', () => {
  it('Given several measured blocks, should compose each line top against its own block offset', () => {
    const captured = renderHook()

    layout(captured.current!, 'lead', 0)
    textLayout(captured.current!, 'lead', ['we updated our'], 30)
    layout(captured.current!, BAND_BLOCK, 100)
    textLayout(captured.current!, BAND_BLOCK, ['new accounts now', 'start with four'])

    expect(captured.current!.lines).toEqual([
      { blockId: 'lead', text: 'we updated our', top: 0, height: 30 },
      { blockId: BAND_BLOCK, text: 'new accounts now', top: 100, height: LINE_HEIGHT },
      {
        blockId: BAND_BLOCK,
        text: 'start with four',
        top: 100 + LINE_HEIGHT,
        height: LINE_HEIGHT,
      },
    ])
  })

  it('Given a block measured before its layout lands, should withhold its lines until the offset is known', () => {
    const captured = renderHook()

    textLayout(captured.current!, BAND_BLOCK, ['new accounts now'])
    expect(captured.current!.lines).toEqual([])

    layout(captured.current!, BAND_BLOCK, 64)
    expect(captured.current!.lines).toEqual([
      { blockId: BAND_BLOCK, text: 'new accounts now', top: 64, height: LINE_HEIGHT },
    ])
  })

  it('Given the band block, should take the falloff band width from its first line only', () => {
    const captured = renderHook()

    textLayout(captured.current!, 'lead', ['we updated our'], 30)
    expect(captured.current!.bandLineHeight).toBe(0)

    textLayout(captured.current!, BAND_BLOCK, ['new accounts now'], LINE_HEIGHT)
    expect(captured.current!.bandLineHeight).toBe(LINE_HEIGHT)
  })

  it('Given the same measurement fired again, should keep the previous line objects rather than re-render the fades', () => {
    const captured = renderHook()

    layout(captured.current!, BAND_BLOCK, 40)
    textLayout(captured.current!, BAND_BLOCK, ['new accounts now'])
    const first = captured.current!.lines

    textLayout(captured.current!, BAND_BLOCK, ['new accounts now'])

    expect(captured.current!.lines).toBe(first)
  })

  it('Given a re-measure at a different scale, should replace that block’s lines', () => {
    const captured = renderHook()

    layout(captured.current!, BAND_BLOCK, 40)
    textLayout(captured.current!, BAND_BLOCK, ['new accounts now'])
    textLayout(captured.current!, BAND_BLOCK, ['new', 'accounts', 'now'], 54)

    expect(captured.current!.lines.map((line) => line.text)).toEqual([
      'new',
      'accounts',
      'now',
    ])
    expect(captured.current!.bandLineHeight).toBe(54)
  })

  it('Given trailing whitespace in a measured line, should trim it so the fading copy matches the ghost', () => {
    const captured = renderHook()

    layout(captured.current!, BAND_BLOCK, 0)
    textLayout(captured.current!, BAND_BLOCK, ['new accounts now  '])

    expect(captured.current!.lines[0]!.text).toBe('new accounts now')
  })

  it('Given content taller than the viewport, should report the reading region as scrollable', () => {
    const captured = renderHook()

    act(() => {
      captured.current!.handleLayout({
        nativeEvent: { layout: { height: 200, y: 0, x: 0, width: 320 } },
      } as never)
      captured.current!.handleContentSizeChange(320, 800)
    })

    expect(captured.current!.scrollable).toBe(true)
  })
})
