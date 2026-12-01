import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t: number) => t } }))

vi.mock('react-native-android-widget', () => ({
  FlexWidget: 'FlexWidget',
  SvgWidget: 'SvgWidget',
  TextWidget: 'TextWidget',
}))

vi.mock('react-native-svg', () => ({
  default: () => null,
  Circle: () => null,
  Defs: () => null,
  Mask: () => null,
  Path: () => null,
  RadialGradient: () => null,
  Rect: () => null,
  Stop: () => null,
}))

import { widget } from '@tides/styleguide'
import { skyWidgetRowChrome } from './components/sky-widget-row/sky-widget-row'
import { skyWidgetSmallChrome } from './components/sky-widget-small/sky-widget-small'
import { fitWhisperType, type WhisperChrome } from './fit-whisper-type'

const NO_CHROME: WhisperChrome = { horizontal: 0, vertical: 0 }

const ROOMY = { width: 400, height: 400 }

const floorDpAt = (lines: 1 | 2 | 3 | 4, fontSize: number): number =>
  (widget.whisper.measureFloorDp[lines] * fontSize) / widget.whisper.measureFloorBase

describe('[fitWhisperType] unknown dimensions', () => {
  it('Given a launcher that has not written its options bundle yet, should read a zero width as unknown rather than as small', () => {
    expect(
      fitWhisperType({
        width: 0,
        height: 400,
        chrome: NO_CHROME,
        budget: widget.whisper.small,
      }),
    ).toBeNull()
  })

  it('Given a zero reported height, should read it as unknown rather than as a one-line cell', () => {
    expect(
      fitWhisperType({
        width: 400,
        height: 0,
        chrome: NO_CHROME,
        budget: widget.whisper.small,
      }),
    ).toBeNull()
  })

  it('Given a negative reported dimension, should stay null on either axis', () => {
    for (const dimensions of [
      { width: -1, height: 400 },
      { width: 400, height: -1 },
      { width: -1, height: -1 },
    ]) {
      expect(
        fitWhisperType({ ...dimensions, chrome: NO_CHROME, budget: widget.whisper.small }),
      ).toBeNull()
    }
  })

  it('Given chrome that eats the whole cell, should return null rather than a negative measure', () => {
    expect(
      fitWhisperType({
        width: 20,
        height: 400,
        chrome: skyWidgetSmallChrome,
        budget: widget.whisper.small,
      }),
    ).toBeNull()
    expect(
      fitWhisperType({
        width: 400,
        height: skyWidgetSmallChrome.vertical,
        chrome: skyWidgetSmallChrome,
        budget: widget.whisper.small,
      }),
    ).toBeNull()
  })
})

describe('[fitWhisperType] the measure floor', () => {
  it('Given a measure exactly at the catalog floor, should render — the comparison is inclusive', () => {
    const fitted = fitWhisperType({
      width: floorDpAt(3, 15),
      height: 400,
      chrome: NO_CHROME,
      budget: widget.whisper.small,
    })

    expect(fitted).toEqual({ fontSize: 15, lineHeight: 22, maxLines: 3 })
  })

  it('Given a measure one dp under the floor at the 15sp floor size, should render the moon alone', () => {
    expect(
      fitWhisperType({
        width: floorDpAt(3, 15) - 1,
        height: 400,
        chrome: NO_CHROME,
        budget: widget.whisper.small,
      }),
    ).toBeNull()
  })

  it('Given a taller budget than the table measures, should reuse the deepest measured floor rather than read undefined', () => {
    const fitted = fitWhisperType({
      width: floorDpAt(4, 15),
      height: 400,
      chrome: NO_CHROME,
      budget: { maxFontSize: widget.whisper.minFontSize, maxLines: 9 },
    })

    expect(fitted?.maxLines).toBe(9)
    expect(fitted?.fontSize).toBe(15)
  })

  it('Given a floor table, should scale it linearly from its own base size', () => {
    for (const fontSize of [16, 17, 20, 21]) {
      const budget = { maxFontSize: fontSize, maxLines: 2 }
      const scale = fontSize / widget.whisper.minFontSize

      expect(
        fitWhisperType({
          width: floorDpAt(2, fontSize),
          height: 400,
          chrome: NO_CHROME,
          budget,
          fontScale: scale,
        })?.fontSize,
      ).toBe(fontSize)
      expect(
        fitWhisperType({
          width: floorDpAt(2, fontSize) - 1,
          height: 400,
          chrome: NO_CHROME,
          budget,
          fontScale: scale,
        }),
      ).toBeNull()
    }
  })
})

describe('[fitWhisperType] the height axis', () => {
  it('Given a cell too short for even one line, should render the moon alone rather than clip a line', () => {
    expect(
      fitWhisperType({
        width: 400,
        height: Math.round(widget.whisper.minFontSize * widget.whisper.lineHeightRatio) - 1,
        chrome: NO_CHROME,
        budget: widget.whisper.small,
      }),
    ).toBeNull()
  })

  it('Given a cell that can hold fewer lines than the design ceiling, should ask the wider floor of the smaller budget', () => {
    const twoLineHeight = 2 * Math.round(15 * widget.whisper.lineHeightRatio)

    expect(
      fitWhisperType({
        width: floorDpAt(2, 15),
        height: twoLineHeight,
        chrome: NO_CHROME,
        budget: widget.whisper.small,
      }),
    ).toEqual({ fontSize: 15, lineHeight: 22, maxLines: 2 })
    expect(
      fitWhisperType({
        width: floorDpAt(3, 15),
        height: twoLineHeight,
        chrome: NO_CHROME,
        budget: widget.whisper.small,
      }),
    ).toBeNull()
  })
})

describe('[fitWhisperType] the size is a property of the cell', () => {
  it('Given the largest budget in a roomy cell, should use its ceiling rather than shrink pre-emptively', () => {
    expect(
      fitWhisperType({ ...ROOMY, chrome: NO_CHROME, budget: widget.whisper.large })?.fontSize,
    ).toBe(widget.whisper.large.maxFontSize)
  })

  it('Given any fitted size, should derive the line height from the locked 1.45 ratio rather than a second token', () => {
    for (const fontSize of [15, 16, 17]) {
      const budget = { maxFontSize: fontSize, maxLines: 3 }

      expect(fitWhisperType({ ...ROOMY, chrome: NO_CHROME, budget })?.lineHeight).toBe(
        Math.round(fontSize * widget.whisper.lineHeightRatio),
      )
    }
  })

  it('Given an accessibility font scale, should raise the floor with it and never render below it', () => {
    const scaledFloorSize = Math.round(widget.whisper.minFontSize * 1.3)
    const scaled = fitWhisperType({
      width: floorDpAt(3, scaledFloorSize),
      height: ROOMY.height,
      chrome: NO_CHROME,
      budget: widget.whisper.medium,
      fontScale: 1.3,
    })

    expect(scaled?.fontSize).toBe(scaledFloorSize)
    expect(scaled!.fontSize).toBeGreaterThan(widget.whisper.minFontSize)
  })

  it('Given the locked ranges, should never allow a maximum under the floor', () => {
    for (const budget of [widget.whisper.small, widget.whisper.medium, widget.whisper.large]) {
      expect(budget.maxFontSize).toBeGreaterThanOrEqual(widget.whisper.minFontSize)
    }
  })
})

describe('[fitWhisperType] the 2x2 gate', () => {
  const smallAt = (side: number, fontScale = 1) =>
    fitWhisperType({
      width: side,
      height: side,
      chrome: skyWidgetSmallChrome,
      budget: widget.whisper.small,
      fontScale,
    })

  it('Given the declared 110dp minimum, should render the moon alone — no line budget fits there', () => {
    expect(smallAt(110)).toBeNull()
  })

  it('Given a 150dp cell, should render three lines at 15sp — the base case lands exactly on the floor', () => {
    expect(smallAt(150)).toEqual({ fontSize: 15, lineHeight: 22, maxLines: 3 })
  })

  it('Given a 170dp cell, should render three lines rather than let the budget float past the ceiling', () => {
    expect(smallAt(170)).toEqual({ fontSize: 15, lineHeight: 22, maxLines: 3 })
  })

  it('Given the accessibility font scales, should close the gate exactly where the ruling says', () => {
    expect(smallAt(150, 1.15)).toBeNull()
    expect(smallAt(170, 1.15)?.fontSize).toBe(17)
    expect(smallAt(170, 1.3)).toBeNull()
    expect(smallAt(200, 1.3)?.fontSize).toBe(20)
  })
})

describe('[fitWhisperType] the wide compositions', () => {
  const mediumAt = (width: number, height: number, fontScale = 1) =>
    fitWhisperType({
      width,
      height,
      chrome: skyWidgetRowChrome('medium'),
      budget: widget.whisper.medium,
      fontScale,
    })

  it('Given two cells the 4x2 can reach, should set the whisper at the same size in both — the size follows the cell, never the day', () => {
    expect(mediumAt(250, 110)?.fontSize).toBe(widget.whisper.medium.maxFontSize)
    expect(mediumAt(330, 110)?.fontSize).toBe(widget.whisper.medium.maxFontSize)
  })

  it('Given the nominal 4x2 height, should carry the raised ceiling as a budget rather than a fixed line count', () => {
    expect(mediumAt(250, 110)?.maxLines).toBe(widget.whisper.medium.maxLines)
    expect(widget.whisper.medium.maxLines).toBe(3)
  })

  it('Given the narrow end of the reachable resize band at the accessibility ceiling, should render the moon alone rather than cut the thought', () => {
    expect(mediumAt(250, 110, 1.3)).toBeNull()
  })

  it('Given the 4x3 at its nominal cell, should hold the four-line ceiling at its own ceiling size', () => {
    expect(
      fitWhisperType({
        width: 250,
        height: 180,
        chrome: skyWidgetRowChrome('large'),
        budget: widget.whisper.large,
      }),
    ).toEqual({ fontSize: 17, lineHeight: 25, maxLines: 4 })
  })
})
