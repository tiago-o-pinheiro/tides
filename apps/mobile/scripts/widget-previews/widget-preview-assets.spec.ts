import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'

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

vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t: number) => t } }))

vi.mock('react-native-android-widget', () => ({
  FlexWidget: 'FlexWidget',
  TextWidget: 'TextWidget',
  SvgWidget: 'SvgWidget',
  OverlapWidget: 'OverlapWidget',
}))

import { colors, widget } from '@tides/styleguide'
import { buildMoonSvg } from '../../src/modules/widget/svg/build-moon-svg'
import { splitColorAlpha } from '../../src/modules/widget/svg/split-color-alpha'
import { resolveTodayWidgetGeometry } from '../../src/modules/widget/today-widget-geometry'
import { previewAssetTargets, type PreviewAssetTarget } from './preview-asset-targets'
import { readPng, type PngImage } from './read-png'
import { SKY_PREVIEW_SCENE } from './preview-scenes'

/**
 * Inside the 28dp corner arc and clear of every drawn element on both
 * compositions, so it samples bare plate and nothing else.
 */
const PLATE_PROBE_DP = 12

const TRANSPARENT = { r: 0, g: 0, b: 0, a: 0 }

const plateInk = splitColorAlpha(colors.background.base)
const plateAlpha = Math.round(255 * widget.surface.fillOpacity)
const textInk = splitColorAlpha(colors.text.primary)

/**
 * Chrome composites the 90% plate premultiplied and rounds on the way back out,
 * so the stored channels land within a step of the token. The alpha does not
 * move, which is what actually proves the fill opacity.
 */
const CHANNEL_TOLERANCE = 2

const overPlate = (ink: number, alpha: number): number => alpha * ink + (1 - alpha) * plateInk.r

const inkFloorFor = (alpha: number): number =>
  plateInk.r + 0.6 * (overPlate(textInk.r, alpha) - plateInk.r)

const maxRedIn = (
  image: PngImage,
  region: { x0: number; y0: number; x1: number; y1: number },
): number => {
  let brightest = 0
  for (let y = region.y0; y < region.y1; y += 1) {
    for (let x = region.x0; x < region.x1; x += 1) {
      const { r } = image.pixelAt(x, y)
      if (r > brightest) brightest = r
    }
  }
  return brightest
}

const skyMoonCanvasRightDp = (): number => {
  const moonSize = widget.sky.glyphSize.medium
  const { canvasSize } = buildMoonSvg({
    moon: SKY_PREVIEW_SCENE.moon,
    moonSize,
    glowMoodIdx: null,
    southern: false,
  })
  return widget.sky.padding - (canvasSize - moonSize) / 2 + canvasSize
}

const inkRegionOf = (target: PreviewAssetTarget, image: PngImage) => {
  if (target.widgetName === SKY_PREVIEW_SCENE.widgetName) {
    return {
      x0: Math.round(skyMoonCanvasRightDp() * target.scale),
      y0: 0,
      x1: image.width,
      y1: image.height,
      inkAlpha: widget.whisper.ink,
    }
  }
  const geometry = resolveTodayWidgetGeometry(target.sizeDp.width, target.sizeDp.height)!
  return {
    x0: 0,
    y0: Math.round(geometry.descriptorTop * target.scale),
    x1: image.width,
    y1: Math.round((geometry.descriptorTop + geometry.descriptorHeight) * target.scale),
    inkAlpha: widget.today.descriptorInk,
  }
}

const targets = previewAssetTargets()

describe('[widget-preview-assets]', () => {
  it('Given the locked density table, should have a checked-in asset for every bucket and widget', () => {
    expect(targets).toHaveLength(10)
    for (const target of targets) {
      expect(existsSync(target.absolutePath), `missing ${target.drawableDir}/${target.fileName}`).toBe(
        true,
      )
    }
  })

  it.each(targets.map((target) => [`${target.drawableDir}/${target.fileName}`, target] as const))(
    'Given %s, should be rasterized at exactly the pixel size its density demands',
    (_name, target) => {
      const image = readPng(readFileSync(target.absolutePath))

      expect({ width: image.width, height: image.height }).toEqual(target.pixelSize)
    },
  )

  it.each(targets.map((target) => [`${target.drawableDir}/${target.fileName}`, target] as const))(
    'Given %s, should leave every corner fully transparent rather than baking a plate or a wallpaper behind it',
    (_name, target) => {
      const image = readPng(readFileSync(target.absolutePath))
      const { width, height } = image

      expect(image.pixelAt(0, 0)).toEqual(TRANSPARENT)
      expect(image.pixelAt(width - 1, 0)).toEqual(TRANSPARENT)
      expect(image.pixelAt(0, height - 1)).toEqual(TRANSPARENT)
      expect(image.pixelAt(width - 1, height - 1)).toEqual(TRANSPARENT)
    },
  )

  it.each(targets.map((target) => [`${target.drawableDir}/${target.fileName}`, target] as const))(
    'Given %s, should carry the 90%% Tides plate — not the blank white card the picker used to show',
    (_name, target) => {
      const image = readPng(readFileSync(target.absolutePath))
      const probe = Math.round(PLATE_PROBE_DP * target.scale)
      const pixel = image.pixelAt(probe, probe)

      expect(pixel.a).toBe(plateAlpha)
      expect(Math.abs(pixel.r - plateInk.r)).toBeLessThanOrEqual(CHANNEL_TOLERANCE)
      expect(Math.abs(pixel.g - plateInk.g)).toBeLessThanOrEqual(CHANNEL_TOLERANCE)
      expect(Math.abs(pixel.b - plateInk.b)).toBeLessThanOrEqual(CHANNEL_TOLERANCE)
    },
  )

  it.each(targets.map((target) => [`${target.drawableDir}/${target.fileName}`, target] as const))(
    'Given %s, should carry rendered text where the composition puts it',
    (_name, target) => {
      const image = readPng(readFileSync(target.absolutePath))
      const region = inkRegionOf(target, image)

      expect(maxRedIn(image, region)).toBeGreaterThan(inkFloorFor(region.inkAlpha))
    },
  )
})
