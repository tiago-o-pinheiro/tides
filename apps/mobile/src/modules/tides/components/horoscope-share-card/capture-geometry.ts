import { shareCard } from '@tides/styleguide'

export type CaptureHostGeometry = {
  width: number
  height: number
  scale: number
}

export const resolveCaptureHostGeometry = (pixelRatio: number): CaptureHostGeometry => {
  const safeRatio = Number.isFinite(pixelRatio) && pixelRatio > 0 ? pixelRatio : 1
  return {
    width: shareCard.size.width / safeRatio,
    height: shareCard.size.height / safeRatio,
    scale: 1 / safeRatio,
  }
}
