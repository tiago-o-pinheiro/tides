import { sizes } from '@tides/styleguide'

export const signinFontScaleCeiling = (windowHeight: number) =>
  windowHeight < sizes.signin.compactWindowHeight
    ? sizes.signin.fontScaleCeilingCompact
    : sizes.signin.fontScaleCeiling
