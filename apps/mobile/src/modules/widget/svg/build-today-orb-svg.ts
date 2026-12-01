import { darkColors as colors, widget } from '@tides/styleguide'
import { moodOrbPalette } from '../../../common/lib/mood-orb-keys'
import { splitColorAlpha, type ParsedColor } from './split-color-alpha'

const { size, orbSize, idleOpacity, intensity, halo, core, hotspot, outerGlow } = widget.today

const ORB_MAX_DIAMETER = orbSize * (intensity.diameterBase + intensity.diameterRange)
const GLOW_DIAMETER_RATIO = 1 + 2 * outerGlow.blurRatio

/**
 * Fixed for every state and every intensity: the orb is drawn centred inside a
 * canvas that never resizes, so igniting or dimming it cannot move it by a
 * single pixel. Wide enough for the largest orb and its glow, then clamped to
 * the plate — past the clamp the glow is under 0.023 of the halo's own alpha,
 * which is less ink than the plate can show.
 */
export const TODAY_ORB_CANVAS_SIZE = Math.min(ORB_MAX_DIAMETER * GLOW_DIAMETER_RATIO, size)

export type TodayOrbSvgInput = {
  moodIdx: number | null
  intensityFraction: number | null
}

type GradientStop = { offset: number; color: ParsedColor; opacity: number }

const round = (value: number): number => Math.round(value * 1000) / 1000

const clamp01 = (value: number): number => Math.min(1, Math.max(0, value))

const svgRgb = ({ r, g, b }: ParsedColor): string => `rgb(${r},${g},${b})`

const percent = (fraction: number): string => `${round(fraction * 100)}%`

const farthestCornerFraction = (cxPct: number, cyPct: number): number =>
  Math.hypot(Math.max(cxPct, 1 - cxPct), Math.max(cyPct, 1 - cyPct))

const orbDiameterFor = (intensityFraction: number | null): number =>
  intensityFraction === null
    ? orbSize
    : orbSize * (intensity.diameterBase + intensityFraction * intensity.diameterRange)

const layerOpacityFor = (moodIdx: number | null, intensityFraction: number | null): number => {
  if (moodIdx === null) return idleOpacity
  if (intensityFraction === null) return 1
  return intensity.opacityBase + intensityFraction * intensity.opacityRange
}

const glowStops = (
  haloColor: ParsedColor,
  radius: number,
  glowRadius: number,
): GradientStop[] => {
  const sigma = (glowRadius - radius) / 2
  return [
    ...outerGlow.decay.map(({ sigmasFromOrbEdge, alphaOfHalo }) => ({
      offset: clamp01((radius + sigmasFromOrbEdge * sigma) / glowRadius),
      color: haloColor,
      opacity: haloColor.opacity * alphaOfHalo,
    })),
    { offset: 1, color: haloColor, opacity: 0 },
  ]
}

const radialGradient = (
  id: string,
  centre: { cx: string; cy: string; r: string },
  stops: readonly GradientStop[],
): string =>
  `<radialGradient id="${id}" cx="${centre.cx}" cy="${centre.cy}" r="${centre.r}">` +
  stops
    .map(
      (stop) =>
        `<stop offset="${round(stop.offset * 100)}%" stop-color="${svgRgb(stop.color)}" stop-opacity="${round(stop.opacity)}" />`,
    )
    .join('') +
  '</radialGradient>'

/**
 * Two renderers draw this markup: AndroidSVG 1.4 on the device, Chromium for the
 * picker previews. Only what both agree on is allowed — no filter primitives, no
 * blend modes, no `userSpaceOnUse` — so every soft edge is a radial gradient and
 * every gradient's `r` is the CSS farthest-corner distance the design is written
 * in, restated as a fraction of the bounding box. Device-verify after a change.
 */
export const buildTodayOrbSvg = ({ moodIdx, intensityFraction }: TodayOrbSvgInput): string => {
  const palette = moodIdx === null ? null : moodOrbPalette(moodIdx)
  const coreColor = splitColorAlpha(palette?.core ?? colors.orb.widgetIdle.core)
  const haloColor = splitColorAlpha(palette?.halo ?? colors.orb.widgetIdle.halo)
  const shadowColor = splitColorAlpha(colors.orb.shadow)

  const diameter = orbDiameterFor(palette === null ? null : intensityFraction)
  const radius = diameter / 2
  const centre = TODAY_ORB_CANVAS_SIZE / 2
  const haloRadius = radius * (1 + 2 * halo.insetPct)
  const glowRadius = radius + diameter * outerGlow.blurRatio

  const glowMarkup =
    palette === null
      ? ''
      : radialGradient(
          'todayOrbGlow',
          { cx: '50%', cy: '50%', r: '50%' },
          glowStops(haloColor, radius, glowRadius),
        )

  const haloMarkup = radialGradient(
    'todayOrbHalo',
    { cx: '50%', cy: '50%', r: percent(farthestCornerFraction(0.5, 0.5)) },
    [
      { offset: 0, color: haloColor, opacity: haloColor.opacity },
      { offset: halo.fadeStopPct, color: haloColor, opacity: 0 },
      { offset: 1, color: haloColor, opacity: 0 },
    ],
  )

  const coreMarkup = radialGradient(
    'todayOrbCore',
    {
      cx: percent(core.cxPct),
      cy: percent(core.cyPct),
      r: percent(farthestCornerFraction(core.cxPct, core.cyPct)),
    },
    [
      { offset: 0, color: coreColor, opacity: coreColor.opacity },
      { offset: core.holdStopPct, color: coreColor, opacity: coreColor.opacity },
      { offset: core.shadowStopPct, color: shadowColor, opacity: core.shadowOpacity },
      { offset: 1, color: shadowColor, opacity: 0 },
    ],
  )

  const hotspotMarkup =
    palette === null
      ? ''
      : radialGradient(
          'todayOrbHotspot',
          {
            cx: percent(hotspot.cxPct),
            cy: percent(hotspot.cyPct),
            r: percent(farthestCornerFraction(hotspot.cxPct, hotspot.cyPct)),
          },
          [
            { offset: 0, color: haloColor, opacity: haloColor.opacity },
            { offset: hotspot.fadeStopPct, color: haloColor, opacity: 0 },
            { offset: 1, color: haloColor, opacity: 0 },
          ],
        )

  const glowCircle =
    palette === null
      ? ''
      : `<circle cx="${centre}" cy="${centre}" r="${round(glowRadius)}" fill="url(#todayOrbGlow)" />`
  const haloCircle = `<circle cx="${centre}" cy="${centre}" r="${round(haloRadius)}" fill="url(#todayOrbHalo)" />`
  const coreCircle = `<circle cx="${centre}" cy="${centre}" r="${round(radius)}" fill="url(#todayOrbCore)" />`
  const hotspotCircle =
    palette === null
      ? ''
      : `<circle cx="${centre}" cy="${centre}" r="${round(radius)}" fill="url(#todayOrbHotspot)" />`

  const layerOpacity = round(layerOpacityFor(palette === null ? null : moodIdx, intensityFraction))

  return (
    `<svg viewBox="0 0 ${TODAY_ORB_CANVAS_SIZE} ${TODAY_ORB_CANVAS_SIZE}" width="${TODAY_ORB_CANVAS_SIZE}" height="${TODAY_ORB_CANVAS_SIZE}">` +
    `<defs>${glowMarkup}${haloMarkup}${coreMarkup}${hotspotMarkup}</defs>` +
    `<g opacity="${layerOpacity}">${glowCircle}${haloCircle}${coreCircle}${hotspotCircle}</g>` +
    '</svg>'
  )
}
