import { useContext, useState } from 'react'
import {
  Platform,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type LayoutChangeEvent,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { sizes, spacing, typography } from '@tides/styleguide'
import { ChromeGlyph, QuietAction } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useHaze } from '../../../../common/components'
import { useOpenDocument } from '../../../../common/hooks/use-open-document'
import { useTranslate, useLanguage } from '../../../language'
import { privacyUrl, termsUrl } from '../../../../core/constants/legal-urls'
import {
  useProviderSignIn,
  type SignInProvider,
} from '../../hooks/use-provider-sign-in'
import { useFooterHazeClearance } from '../../hooks/use-footer-haze-clearance'
import { AppleMark } from '../apple-mark'
import { GoogleMark } from '../google-mark'
import { TermsLine } from '../terms-line'
import { WhySignInSheet } from '../why-sign-in-sheet'
import type { OnbMode } from '../onboarding.theme'
import { FooterLayoutContext } from '../footer-layout.context'
import { ProviderButton } from './provider-button'

const isIOS = Platform.OS === 'ios'
const PRIMARY_PROVIDER: SignInProvider = isIOS ? 'apple' : 'google'

type SignInFooterProps = {
  mode?: OnbMode
  onEmail?: () => void
}

export const SignInFooter = ({ mode = 'dark', onEmail }: SignInFooterProps) => {
  const { colors } = useTheme()
  const t = useTranslate()
  const haze = useHaze()
  const { language: locale } = useLanguage()
  const insets = useSafeAreaInsets()
  const { height: windowHeight } = useWindowDimensions()
  const { openDocument } = useOpenDocument()
  const reportFooterLayout = useContext(FooterLayoutContext)
  const [isWhyOpen, setIsWhyOpen] = useState(false)
  const { pending, error, start } = useProviderSignIn({
    locale,
    haze,
    t,
    resumedProvider: PRIMARY_PROVIDER,
  })

  const noteAbove = error !== null && error.kind !== 'cancelled'
  const noteBelow = error?.kind === 'cancelled'
  const noteText = error === null ? null : t(`onboarding.${error.provider}.error.${error.kind}`)
  const clearHaze = useFooterHazeClearance(sizes.onboardingFooterFalloff)
  const onPanelLayout = (event: LayoutChangeEvent) => {
    reportFooterLayout(event)
    clearHaze(event)
  }
  const termsCeiling =
    windowHeight < sizes.signin.compactWindowHeight
      ? { fontScaleCeiling: sizes.signin.fontScaleCeilingCompact }
      : {}
  const inkTone = isIOS ? 'surface' : 'ink'
  const googleMarkColor = isIOS ? colors.text.primary : colors.background.base

  return (
    <View
      onLayout={onPanelLayout}
      style={[
        styles.panel,
        {
          backgroundColor: colors.material.sheetFallback,
          paddingBottom: insets.bottom + spacing[4],
        },
      ]}
    >
      {noteAbove && noteText !== null ? (
        <Text
          maxFontSizeMultiplier={sizes.signin.fontScaleCeiling}
          style={[typography.label, styles.noteAbove, { color: colors.text.secondary }]}
        >
          {noteText}
        </Text>
      ) : null}

      {isIOS ? (
        <View style={styles.slot}>
          <ProviderButton
            tone="ink"
            label={
              pending === 'apple'
                ? t('onboarding.apple.cta.loading')
                : t('onboarding.apple.cta')
            }
            glyph={
              pending === 'apple' ? null : <AppleMark color={colors.background.base} />
            }
            loading={pending === 'apple'}
            accessibilityLabel={t('onboarding.apple.cta.a11y')}
            onPress={() => {
              void start('apple')
            }}
          />
        </View>
      ) : null}

      <ProviderButton
        tone={inkTone}
        label={
          pending === 'google'
            ? t('onboarding.google.cta.loading')
            : t('onboarding.google.cta')
        }
        glyph={
          pending === 'google' ? null : <GoogleMark size={sizes.glyph.action} color={googleMarkColor} />
        }
        loading={pending === 'google'}
        accessibilityLabel={t('onboarding.google.cta.a11y')}
        onPress={() => {
          void start('google')
        }}
      />

      {noteBelow && noteText !== null ? (
        <Text
          maxFontSizeMultiplier={sizes.signin.fontScaleCeiling}
          style={[typography.label, styles.noteBelow, { color: colors.text.secondary }]}
        >
          {noteText}
        </Text>
      ) : null}

      {onEmail && isIOS ? (
        <View style={styles.iosEmail}>
          <QuietAction
            scale="chrome"
            maxFontSizeMultiplier={sizes.fontScaleCeiling.fixed}
            tone="secondary"
            label={t('auth.email.entry')}
            accessibilityLabel={t('auth.email.entry.a11y')}
            onPress={onEmail}
          />
        </View>
      ) : null}

      {onEmail && !isIOS ? (
        <View style={styles.androidEmail}>
          <ProviderButton
            tone="surface"
            label={t('auth.email.entry')}
            glyph={
              <ChromeGlyph name="letter" size={sizes.glyph.action} color={colors.text.primary} />
            }
            accessibilityLabel={t('auth.email.entry.a11y')}
            onPress={onEmail}
          />
        </View>
      ) : null}

      <View style={styles.terms}>
        <TermsLine
          mode={mode}
          compact
          {...termsCeiling}
          onTerms={() => {
            openDocument(termsUrl(locale))
          }}
          onPrivacy={() => {
            openDocument(privacyUrl(locale))
          }}
        />
      </View>

      <View style={styles.why}>
        <QuietAction
          scale="chrome"
          maxFontSizeMultiplier={sizes.fontScaleCeiling.fixed}
          tone="secondary"
          label={t('signin.why')}
          onPress={() => {
            setIsWhyOpen(true)
          }}
        />
      </View>

      <WhySignInSheet
        visible={isWhyOpen}
        onClose={() => {
          setIsWhyOpen(false)
        }}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  panel: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: sizes.signin.panelPadding,
    paddingHorizontal: sizes.signin.panelPadding,
    borderTopLeftRadius: sizes.signin.panelRadius,
    borderTopRightRadius: sizes.signin.panelRadius,
  },
  slot: {
    marginBottom: sizes.signin.buttonGap,
  },
  androidEmail: {
    marginTop: sizes.signin.buttonGap,
  },
  iosEmail: {
    marginTop: sizes.signin.brandGap,
    minHeight: sizes.touchTarget.min,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noteAbove: {
    textAlign: 'center',
    marginBottom: spacing[4],
  },
  noteBelow: {
    textAlign: 'center',
    marginTop: spacing[4],
  },
  terms: {
    marginTop: sizes.signin.promiseGap,
  },
  why: {
    marginTop: sizes.signin.subGap,
    minHeight: sizes.touchTarget.min,
    justifyContent: 'center',
    alignItems: 'center',
  },
})
