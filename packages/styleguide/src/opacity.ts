export const opacity = {
  hidden: 0,
  disabled: 0.4,
  settingsRowDisabledLight: 0.88,
  unset: 0.5,
  unsetLight: 0.76,
  unsetNumeralLight: 0.56,
  set: 1,
  arrival: {
    title: 0.9,
    body: 0.66,
    bodyLight: 0.88,
  },
  wait: {
    floor: 0.55,
    peak: 0.9,
  },
  orbYield: 0.78,
  cellCover: { dark: 0.85, light: 1 },
  wordsFalloff: [1, 1, 0.55, 0.2],
  moodMarkHighlight: 0.45,
  intensityTick: 0.35,
  intensityBaseline: 0.18,
} as const

export type OpacityToken = keyof typeof opacity
