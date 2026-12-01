export type Rgb = readonly [number, number, number]

export const hexToRgb = (hex: string): Rgb => {
  const value = hex.replace('#', '')
  return [0, 2, 4].map((offset) => parseInt(value.slice(offset, offset + 2), 16)) as unknown as Rgb
}

const srgbChannelToLinear = (channel255: number): number => {
  const channel = channel255 / 255
  return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
}

export const relativeLuminanceOf = ([r, g, b]: Rgb): number =>
  0.2126 * srgbChannelToLinear(r) + 0.7152 * srgbChannelToLinear(g) + 0.0722 * srgbChannelToLinear(b)

export const sourceOverComposite = (
  background: Rgb,
  foreground: Rgb,
  foregroundAlpha: number,
): Rgb => [
  background[0] * (1 - foregroundAlpha) + foreground[0] * foregroundAlpha,
  background[1] * (1 - foregroundAlpha) + foreground[1] * foregroundAlpha,
  background[2] * (1 - foregroundAlpha) + foreground[2] * foregroundAlpha,
]

export const contrastRatio = (luminanceA: number, luminanceB: number): number =>
  (Math.max(luminanceA, luminanceB) + 0.05) / (Math.min(luminanceA, luminanceB) + 0.05)

export const contrastOfInkOverComposite = (
  plate: Rgb,
  ink: Rgb,
  ambienceAlpha: number,
  inkAlpha: number,
): number => {
  const background = sourceOverComposite(plate, ink, ambienceAlpha)
  const backgroundLuminance = relativeLuminanceOf(background)
  return contrastRatio(
    relativeLuminanceOf(sourceOverComposite(background, ink, inkAlpha)),
    backgroundLuminance,
  )
}
