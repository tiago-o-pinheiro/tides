export const PORTRAIT_ASPECT = 585 / 390
export const PORTRAIT_SKY_SHARE = 0.46

type PortraitOffsetInput = {
  textBottom: number
  portraitHeight: number
  gap: number
}

export const portraitOffset = ({ textBottom, portraitHeight, gap }: PortraitOffsetInput) =>
  Math.max(0, textBottom + gap - portraitHeight * PORTRAIT_SKY_SHARE)
