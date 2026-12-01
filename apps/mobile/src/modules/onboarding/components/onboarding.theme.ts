import type { ColorPalette } from '@tides/styleguide'
import { byScheme, useTheme } from '@tides/ui/theme'

export type OnbMode = 'dark' | 'light'

export type OnbTheme = {
  ink: string
  inkSecondary: string
  inkTertiary: string
  placeholder: string
  hairline: string
  hairlineStrong: string
  underlineRest: string
  underlinePress: string
  canvas: string
  canvasGradient: string
  whisperFill: string
}

const darkOnbTheme = (colors: ColorPalette): OnbTheme => ({
  ink: colors.text.primary,
  inkSecondary: colors.text.secondary,
  inkTertiary: colors.text.tertiary,
  placeholder: colors.text.tertiary,
  hairline: colors.ink.hairline,
  hairlineStrong: colors.ink.faint,
  underlineRest: colors.quietUnderline.rest,
  underlinePress: colors.quietUnderline.press,
  canvas: colors.background.base,
  canvasGradient: colors.atmosphere.evening.a,
  whisperFill: colors.material.hazeWashWhisper,
})

const lightOnbTheme = ({ onboardingLight }: ColorPalette): OnbTheme => ({
  ink: onboardingLight.ink,
  inkSecondary: onboardingLight.inkSecondary,
  inkTertiary: onboardingLight.inkTertiary,
  placeholder: onboardingLight.placeholder,
  hairline: onboardingLight.hairline,
  hairlineStrong: onboardingLight.hairlineStrong,
  underlineRest: onboardingLight.underlineRest,
  underlinePress: onboardingLight.underlinePress,
  canvas: onboardingLight.canvas,
  canvasGradient: onboardingLight.canvasGradient,
  whisperFill: onboardingLight.hairline,
})

const onbThemeFor = byScheme((colors, scheme) =>
  scheme === 'light' ? lightOnbTheme(colors) : darkOnbTheme(colors),
)

export const useOnbTheme = (mode: OnbMode = 'dark'): OnbTheme => {
  const { scheme } = useTheme()
  return onbThemeFor(mode === 'light' ? 'light' : scheme)
}
