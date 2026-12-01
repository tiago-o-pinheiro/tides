import { StyleSheet, Text, type TextProps } from 'react-native'
import { spacing, typography } from '@tides/styleguide'
import { useTranslate } from '../../../language'
import { useOnbTheme, type OnbMode } from '../onboarding.theme'


const TERMS_FONT_SCALE_CEILING = 1.6

type TermsLineProps = {
  mode: OnbMode
  onTerms: () => void
  onPrivacy: () => void
  compact?: boolean
  fontScaleCeiling?: number
}

export const TermsLine = ({
  mode,
  onTerms,
  onPrivacy,
  compact = false,
  fontScaleCeiling = TERMS_FONT_SCALE_CEILING,
}: TermsLineProps) => {
  const t = useTranslate()
  const th = useOnbTheme(mode)

  const line = t('auth.terms.line', {
    terms: 'TERMS',
    privacy: 'PRIVACY',
  })
  const segments = line.split(/(TERMS|PRIVACY)/)

  const linkHitSlop = {
    hitSlop: { top: 12, bottom: 12, left: 4, right: 4 },
  } as unknown as Pick<TextProps, never>

  const baseStyle = [typography.label, { color: th.inkTertiary }]
  const linkStyle = [
    typography.label,
    {
      color: th.inkSecondary,
      textDecorationLine: 'underline' as const,
      textDecorationColor: th.hairline,
    },
  ]

  return (
    <Text
      maxFontSizeMultiplier={fontScaleCeiling}
      style={[styles.terms, compact && styles.seated, { color: th.inkTertiary }]}
    >
      {segments.map((seg, idx) => {
        if (seg === 'TERMS') {
          return (
            <Text
              key={idx}
              accessibilityRole="link"
              onPress={onTerms}
              {...linkHitSlop}
              style={linkStyle}
            >
              {t('auth.terms.terms-link')}
            </Text>
          )
        }
        if (seg === 'PRIVACY') {
          return (
            <Text
              key={idx}
              accessibilityRole="link"
              onPress={onPrivacy}
              {...linkHitSlop}
              style={linkStyle}
            >
              {t('auth.terms.privacy-link')}
            </Text>
          )
        }
        return (
          <Text key={idx} style={baseStyle}>
            {seg}
          </Text>
        )
      })}
    </Text>
  )
}

const styles = StyleSheet.create({
  terms: {
    marginTop: spacing[5],
    textAlign: 'center',
  },
  seated: {
    marginTop: 0,
  },
})
