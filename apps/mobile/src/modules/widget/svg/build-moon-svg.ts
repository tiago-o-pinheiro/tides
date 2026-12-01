import { darkColors as colors, widget } from '@tides/styleguide'
import {
  buildLitGlowGeometry,
  buildLitPath,
  MOON_DARK_ILLUMINATION_THRESHOLD,
  MOON_FULL_ILLUMINATION_THRESHOLD,
} from '../../../common/components/moon-phase'
import type { WidgetMoon } from '../resolve-widget-content'
import { moodOrbPalette } from '../../../common/lib/mood-orb-keys'
import {
  litDiscRadius,
  litSideSign,
  remapPhaseToLitDisc,
  renderWaxing,
  softeningBands,
  terminatorSamplePhases,
  unclampedSofteningBands,
} from './moon-soft-geometry'
import { splitColorAlpha, type ParsedColor } from './split-color-alpha'

export type BuildMoonSvgInput = {
  moon: WidgetMoon
  moonSize: number
  dim?: boolean
  glowMoodIdx: number | null
  southern?: boolean
}

export type MoonSvg = { markup: string; canvasSize: number }

type GradientStop = { offset: number; color: ParsedColor; opacity: number }

const BLACK: ParsedColor = { r: 0, g: 0, b: 0, opacity: 1 }

const round = (value: number): number => Math.round(value * 10000) / 10000

const svgRgb = ({ r, g, b }: ParsedColor): string => `rgb(${r},${g},${b})`

const pct = (fraction: number): string => `${round(fraction * 100)}%`

const radialGradient = (
  id: string,
  centre: { cx: number; cy: number; r: number },
  stops: readonly GradientStop[],
): string =>
  `<radialGradient id="${id}" cx="${pct(centre.cx)}" cy="${pct(centre.cy)}" r="${pct(centre.r)}">` +
  stops
    .map(
      (stop) =>
        `<stop offset="${pct(stop.offset)}" stop-color="${svgRgb(stop.color)}" stop-opacity="${round(stop.opacity * stop.color.opacity)}" />`,
    )
    .join('') +
  '</radialGradient>'

const CENTRED = { cx: 0.5, cy: 0.5, r: 0.5 } as const

const circle = (cx: number, cy: number, r: number, fill: string): string =>
  `<circle cx="${round(cx)}" cy="${round(cy)}" r="${round(r)}" fill="${fill}" />`

type SvgLayer = { defs: string; body: string }

const NO_LAYER: SvgLayer = { defs: '', body: '' }

type HaloTint = { color: ParsedColor; coreAlpha: number; limbAlpha: number }

type HaloGeometry = { centre: number; radius: number; reach: number; sigma: number }

/**
 * The halo's alphas are flat from the disc centre to the limb and Gaussian outward, so every
 * declared value is spent where it can be seen rather than behind an opaque disc. Its reach is a
 * property of the plate, not of the glyph: one inset past the limb, which is exactly the gutter
 * between the disc and the plate's own edge.
 */
const haloGeometry = (centre: number, radius: number): HaloGeometry => {
  const reachPastLimb = widget.moonHalo.reachOfInset * widget.sky.padding
  return {
    centre,
    radius,
    reach: radius + reachPastLimb,
    sigma: reachPastLimb * widget.moonHalo.blurRatio,
  }
}

const CREAM_TINT: HaloTint = {
  color: splitColorAlpha(colors.moon.widgetBloom),
  coreAlpha: widget.moonHalo.limbAlpha,
  limbAlpha: widget.moonHalo.limbAlpha,
}

const moodTint = (glowMoodIdx: number | null): HaloTint | null => {
  const palette = glowMoodIdx === null ? null : moodOrbPalette(glowMoodIdx)
  if (palette === null) return null
  return {
    color: splitColorAlpha(palette.glow),
    coreAlpha: widget.moonHalo.moodCoreAlphaMul,
    limbAlpha: widget.moonHalo.moodLimbAlphaMul,
  }
}

const haloMarkup = (
  id: string,
  tint: HaloTint,
  { centre, radius, reach, sigma }: HaloGeometry,
): SvgLayer => ({
  defs: radialGradient(id, CENTRED, [
    { offset: 0, color: tint.color, opacity: tint.coreAlpha },
    ...widget.moonHalo.decay.map(({ sigmasFromLimb, alphaOfLimb }) => ({
      offset: (radius + sigmasFromLimb * sigma) / reach,
      color: tint.color,
      opacity: tint.limbAlpha * alphaOfLimb,
    })),
    { offset: 1, color: tint.color, opacity: 0 },
  ]),
  body: circle(centre, centre, reach, `url(#${id})`),
})

const veilMarkup = (
  illumination: number,
  anchorX: number,
  centre: number,
  radius: number,
): SvgLayer => {
  const veil = splitColorAlpha(colors.moon.widgetLit.mid)
  const anchorRadius = Math.max(illumination, widget.moonVeil.anchorMinRadius) * radius
  // The veil rides the lit limb rather than the disc centre, so near full illumination
  // `extentMul` asks for more than a canvas of disc-plus-one-inset can hold. Compressing it
  // costs about 1 ΔL* of ink at the rim; widening the canvas would cost the whisper its measure.
  const distanceToCanvasEdge = centre - Math.abs(anchorX - centre)
  return {
    defs: radialGradient(
      'veil',
      CENTRED,
      widget.moonVeil.stops.map(([offset, opacity]) => ({ offset, color: veil, opacity })),
    ),
    body: circle(
      anchorX,
      centre,
      Math.min(anchorRadius * widget.moonVeil.extentMul, distanceToCanvasEdge),
      'url(#veil)',
    ),
  }
}

const litGradientMarkup = (side: number): string => {
  const { litGradient, litStops } = widget.moonSoft
  const ramp = [
    colors.moon.widgetLit.inner,
    colors.moon.widgetLit.mid,
    colors.moon.widgetLit.outer,
    colors.moon.widgetLit.edge,
  ].map(splitColorAlpha)

  return radialGradient(
    'lit',
    {
      cx: side > 0 ? litGradient.cxWaxing : litGradient.cxWaning,
      cy: litGradient.cy,
      r: litGradient.r,
    },
    litStops.map(([offset, opacity], index) => ({
      offset,
      color: ramp[index] ?? BLACK,
      opacity,
    })),
  )
}

const limbFadeMarkup = (limb: number): string => {
  const { limbFadeRadiusMul, limbFadeAlpha } = widget.moonSoft
  const offsets = [
    (1 - limb / 2) / limbFadeRadiusMul,
    (1 - limb / 4) / limbFadeRadiusMul,
    1 / limbFadeRadiusMul,
    (1 + limb / 4) / limbFadeRadiusMul,
    (1 + limb / 2) / limbFadeRadiusMul,
    1,
  ]
  return radialGradient(
    'limbFade',
    CENTRED,
    offsets.map((offset, index) => ({ offset, color: BLACK, opacity: limbFadeAlpha[index] ?? 1 })),
  )
}

const terminatorStackMarkup = (
  illumination: number,
  waxing: boolean,
  centre: number,
  bands: { terminator: number; limb: number },
  litRadius: number,
): string =>
  terminatorSamplePhases(illumination, bands.terminator)
    .map((phase, index) => {
      const path = buildLitPath(remapPhaseToLitDisc(phase, bands.limb), waxing, {
        cx: centre,
        cy: centre,
        r: litRadius,
      })
      return `<path d="${path}" fill="white" fill-opacity="${widget.moonSoft.stepAlpha[index] ?? 1}" />`
    })
    .join('')

export const buildMoonSvg = ({
  moon,
  moonSize,
  dim = false,
  glowMoodIdx,
  southern = false,
}: BuildMoonSvgInput): MoonSvg => {
  const canvasSize = moonSize + 2 * widget.sky.padding
  const radius = moonSize / 2
  const centre = canvasSize / 2

  const unlitFillOpacity = dim ? widget.largeMoonDim.unlitFill : widget.sky.unlitFill
  const discOpacity = dim ? widget.largeMoonDim.discOpacity : 1

  const illumination = moon.known ? moon.illumination : 0
  const isDarkOnly = !moon.known || illumination <= MOON_DARK_ILLUMINATION_THRESHOLD
  const isFullyLit = moon.known && illumination >= MOON_FULL_ILLUMINATION_THRESHOLD
  const waxing = renderWaxing(moon.known ? moon.waxing : true, southern)
  const bands = isFullyLit ? unclampedSofteningBands() : softeningBands(illumination)
  const litRadius = litDiscRadius(radius, bands.limb)

  const halo = haloGeometry(centre, radius)
  const mood = moodTint(glowMoodIdx)
  const moodHalo = mood === null ? NO_LAYER : haloMarkup('moodHalo', mood, halo)
  const creamHalo = haloMarkup('creamHalo', CREAM_TINT, halo)

  const unlitInk = splitColorAlpha(colors.text.primary)
  const body =
    `<circle cx="${centre}" cy="${centre}" r="${round(radius)}" ` +
    `fill="${svgRgb(unlitInk)}" fill-opacity="${round(unlitInk.opacity * unlitFillOpacity)}" ` +
    `stroke="${svgRgb(unlitInk)}" stroke-opacity="${widget.sky.rim.opacity}" ` +
    `stroke-width="${widget.sky.rim.strokeWidth}" />`

  if (isDarkOnly) {
    const markup =
      `<svg viewBox="0 0 ${canvasSize} ${canvasSize}" width="${canvasSize}" height="${canvasSize}">` +
      `<defs>${moodHalo.defs}${creamHalo.defs}</defs>${moodHalo.body}${creamHalo.body}${body}</svg>`
    return { markup, canvasSize }
  }

  const side = litSideSign(waxing)
  const veil = veilMarkup(
    illumination,
    buildLitGlowGeometry(illumination, waxing, { cx: centre, cy: centre, r: radius }).anchorX,
    centre,
    radius,
  )

  const litElementRadius = radius * widget.moonSoft.litElementRadiusMul
  const maskRegion = isFullyLit
    ? circle(centre, centre, litRadius, 'white')
    : terminatorStackMarkup(illumination, waxing, centre, bands, litRadius)
  const mask =
    `<mask id="litCore"><rect x="0" y="0" width="${canvasSize}" height="${canvasSize}" fill="black" />` +
    `${maskRegion}${circle(centre, centre, litElementRadius, 'url(#limbFade)')}</mask>`

  const lit =
    `<circle cx="${centre}" cy="${centre}" r="${round(litElementRadius)}" ` +
    'fill="url(#lit)" mask="url(#litCore)" />'

  const markup =
    `<svg viewBox="0 0 ${canvasSize} ${canvasSize}" width="${canvasSize}" height="${canvasSize}">` +
    `<defs>${moodHalo.defs}${creamHalo.defs}${veil.defs}${litGradientMarkup(side)}${limbFadeMarkup(bands.limb)}${mask}</defs>` +
    `${moodHalo.body}${creamHalo.body}${body}` +
    `<g opacity="${discOpacity}">${veil.body}${lit}</g>` +
    '</svg>'

  return { markup, canvasSize }
}
