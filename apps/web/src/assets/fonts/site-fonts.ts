import localFont from 'next/font/local'

export const cormorantMedium = localFont({
  src: [{ path: './CormorantGaramond-Medium.subset.woff2', weight: '500', style: 'normal' }],
  display: 'swap',
  fallback: ['Cormorant Medium Fallback', 'Georgia', 'Times New Roman', 'serif'],
  adjustFontFallback: false,
  variable: '--font-cormorant-medium',
})

export const cormorantItalic = localFont({
  src: [{ path: './CormorantGaramond-Italic.subset.woff2', weight: '400', style: 'italic' }],
  display: 'swap',
  fallback: ['Cormorant Italic Fallback', 'Georgia', 'Times New Roman', 'serif'],
  adjustFontFallback: false,
  variable: '--font-cormorant-italic',
})

export const dmSansRegular = localFont({
  src: [{ path: './DMSans-Regular.subset.woff2', weight: '400', style: 'normal' }],
  display: 'swap',
  fallback: ['DM Sans Fallback', 'Helvetica Neue', 'Arial', 'sans-serif'],
  adjustFontFallback: false,
  variable: '--font-dm-sans',
})

export const dmSansMedium = localFont({
  src: [{ path: './DMSans-Medium.subset.woff2', weight: '500', style: 'normal' }],
  display: 'swap',
  fallback: ['DM Sans Medium Fallback', 'Helvetica Neue', 'Arial', 'sans-serif'],
  adjustFontFallback: false,
  variable: '--font-dm-sans-medium',
})

export const SITE_FONT_VARIABLES = [
  cormorantMedium.variable,
  cormorantItalic.variable,
  dmSansRegular.variable,
  dmSansMedium.variable,
].join(' ')
