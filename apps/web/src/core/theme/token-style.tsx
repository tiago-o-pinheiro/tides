import {
  darkColors,
  duration,
  easingCurve,
  lightColors,
  orbGeometry,
  pressScale,
  radius,
  revealTranslateY,
  typography,
} from './tokens'
import { createWebColorTokens, webSpacing } from './web-tokens'

const [easeX1, easeY1, easeX2, easeY2] = easingCurve.gentle
const DECELERATION_EASING = `cubic-bezier(${easeX1}, ${easeY1}, ${easeX2}, ${easeY2})`

const SERIF_FALLBACK = "'Cormorant Medium Fallback', Georgia, 'Times New Roman', serif"
const SERIF_ITALIC_FALLBACK = "'Cormorant Italic Fallback', Georgia, 'Times New Roman', serif"
const SANS_FALLBACK = "'DM Sans Fallback', 'Helvetica Neue', Arial, sans-serif"
const SANS_MEDIUM_FALLBACK = "'DM Sans Medium Fallback', 'Helvetica Neue', Arial, sans-serif"

type SitePalette = typeof darkColors | typeof lightColors

type TextRole = { readonly fontSize: number; readonly lineHeight: number }

const REM_PX = 16
const [breathX1, breathY1, breathX2, breathY2] = orbGeometry.breath.easingCurve
const BREATH_EASING = `cubic-bezier(${breathX1}, ${breathY1}, ${breathX2}, ${breathY2})`

const toRem = (px: number): string => `${Number.parseFloat((px / REM_PX).toFixed(4))}rem`
const toRatio = (numerator: number, denominator: number): string =>
  `${Number.parseFloat((numerator / denominator).toFixed(4))}`

const roleVariables = (name: string, role: TextRole): string =>
  `  --fs-${name}: ${toRem(role.fontSize)};
  --lh-${name}: ${toRatio(role.lineHeight, role.fontSize)};`

const colorVariables = (palette: SitePalette): string => {
  const { webInk, webBand, webGlow, webShadow } = createWebColorTokens(palette)

  return `  --canvas: ${palette.background.base};
  --glow-evening: ${webGlow.evening};
  --glow-evening-clear: ${webGlow.eveningClear};
  --ink: ${palette.text.primary};
  --ink-secondary: ${palette.text.secondary};
  --ink-tertiary: ${palette.text.tertiary};
  --ink-tertiary-on-card: ${palette.text.tertiaryOnSurface};
  --ink-reading: ${webInk.reading};
  --ink-bullet: ${webInk.bullet};
  --ink-wash: ${palette.ink.wash};
  --ink-hairline: ${palette.ink.hairline};
  --ink-rule: ${palette.ink.rule};
  --ink-faint: ${palette.ink.faint};
  --rule-cream: ${webInk.rule};
  --wash-inline: ${palette.material.hazeWashWhisper};
  --wash-press: ${palette.material.quietWashPress};
  --hairline: ${palette.material.hairlineCream};
  --hairline-wordmark: ${webInk.hairlineWordmark};
  --separator: ${palette.crumbSeparator};

  --sage-ink: ${palette.sage.ink};
  --sage-emph: ${palette.sage.emph};
  --sage-press: ${palette.sage.press};

  --surface-card: ${palette.surface.card};
  --surface-raised: ${palette.surface.raised};
  --surface-edge: ${palette.surface.edge};
  --surface-divider: ${palette.surface.divider};
  --surface-chip: ${palette.surface.chip};
  --surface-button: ${palette.surface.button};

  --band-sticky: ${webBand.sticky};
  --band-sticky-solid: ${webBand.stickySolid};
  --shadow-card: ${webShadow.card};
  --shadow-raised: ${webShadow.raised};
  --shot-shadow: ${webShadow.shotAmbient};`
}

const spacingVariables = Object.entries(webSpacing)
  .map(([step, px]) => `  --s${step}: ${px}px;`)
  .join('\n')

const lightVariables =
  process.env.NODE_ENV === 'production'
    ? ''
    : `:root[data-tides-theme='light'] {
${colorVariables(lightColors)}
  color-scheme: light;
}`

const rootVariables = `:root {
${colorVariables(darkColors)}

  --serif: var(--font-cormorant-medium, ${SERIF_FALLBACK}), ${SERIF_FALLBACK};
  --serif-italic: var(--font-cormorant-italic, ${SERIF_ITALIC_FALLBACK}), ${SERIF_ITALIC_FALLBACK};
  --sans: var(--font-dm-sans, ${SANS_FALLBACK}), ${SANS_FALLBACK};
  --sans-medium: var(--font-dm-sans-medium, ${SANS_MEDIUM_FALLBACK}), ${SANS_MEDIUM_FALLBACK};

${spacingVariables}

  --r-card: ${radius['2xl']}px;
  --r-large: ${webSpacing[6]}px;
  --r-button: ${radius.xl}px;
  --r-inline: ${webSpacing[1]}px;

  --ease-decel: ${DECELERATION_EASING};
  --d-fast: ${duration.fast}ms;
  --d-normal: ${duration.normal}ms;
  --d-settle: ${duration.background}ms;
  --ease-breath: ${BREATH_EASING};
  --breath-cycle: ${orbGeometry.breath.cycleMs}ms;
  --breath-glow-min: ${orbGeometry.breath.glowOpacity.min};
  --breath-glow-max: ${orbGeometry.breath.glowOpacity.max};
  --breath-glow-static: ${orbGeometry.breath.glowOpacityStatic};
  --breath-disc-scale: ${1 + orbGeometry.breath.discScale};
  --rise: ${revealTranslateY}px;
  --press-scale: ${pressScale.default};

  --site-max: 1160px;
  --site-gutter: clamp(20px, 5vw, 64px);
  --header-h: 64px;
  --anchor-clearance: calc(var(--header-h) + env(safe-area-inset-top, 0px) + var(--s4));
  --z-header: 20;
  --z-skip-link: 30;
  --section-gap: clamp(72px, 9vw, 128px);
  --plate-gap: clamp(16px, 2.5vw, 32px);
  --touch-min: 44px;

  --fs-display: clamp(2.5rem, 1.75rem + 3.2vw, 4rem);
  --lh-display: 1.08;
  --fs-h2: clamp(1.875rem, 1.45rem + 1.75vw, 2.75rem);
  --lh-h2: 1.14;
${roleVariables('row-title', typography.title4)}
  --fs-lead: clamp(1.125rem, 1.05rem + 0.3vw, 1.25rem);
  --lh-lead: 1.55;
  --fs-body: 1.0625rem;
  --lh-body: 1.6;
  --fs-row-body: ${toRem(typography.body.fontSize)};
  --lh-row-body: 1.5625;
${roleVariables('small', typography.bodySmall)}
${roleVariables('label', typography.label)}
${roleVariables('dial-word', typography.dialWord)}
${roleVariables('impression', typography.voice)}
  --track-dial-word: ${typography.dialWord.letterSpacing}px;
${roleVariables('eyebrow', typography.eyebrow)}
${roleVariables('button', typography.action)}
  --fs-nav: ${toRem(typography.action.fontSize)};
  --fs-lang: ${toRem(typography.label.fontSize)};
  --track-lang: 0.08em;
  --fs-wordmark: 1.5rem;

  color-scheme: dark;
}

${lightVariables}

@media (min-width: 48em) {
  :root {
    --header-h: 72px;
    --r-large: ${webSpacing[7]}px;
${roleVariables('row-title', typography.title3).replace(/^ {2}/gm, '    ')}
  }
}`


export const TokenStyle = () => <style>{rootVariables}</style>
