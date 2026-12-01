import { ScrollView, Text, View } from 'react-native'
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { delay, duration, easing, revealTranslateY, spacing, stagger, typography } from '@tides/styleguide'
import { AtmosphereBackground } from '../../../../common/components'
import { useOpenDocument } from '../../../../common/hooks/use-open-document'
import { useReduceMotion } from '../../../../common/hooks/use-reduce-motion'
import { useAuth } from '../../../../core/services/auth'
import { privacyUrl, termsUrl } from '../../../../core/constants/legal-urls'
import { useLanguage, useTranslate } from '../../../language'
import { Button, IconButton } from '@tides/ui'
import { PackageLine } from '../components/package-line'
import { TextLink } from '../components/text-link'
import { usePaywall } from '../hooks/use-paywall'
import { paywallStanzaKeys } from '../lib/paywall-stanza-keys'
import { stylesFor } from './Paywall.view.styles'
import { useTheme } from '@tides/ui/theme'
import { usePlatformFeature } from '@tides/ui/hooks/use-platform-feature'
import { astrologyOn } from '../../lib/astrology-on'

const LEGAL_LINK_HIT_SLOP = {
  top: spacing[4],
  bottom: spacing[4],
  left: spacing[2],
  right: spacing[2],
} as const

type PaywallViewProps = {
  onClose: () => void
}

export const PaywallView = ({ onClose }: PaywallViewProps) => {
  const { colors, scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const { language: locale } = useLanguage()
  const insets = useSafeAreaInsets()
  const reduceMotion = useReduceMotion()
  const { user } = useAuth()
  const astrologyEnabled = astrologyOn(user, usePlatformFeature('astrology'))
  const stanzaKeys = paywallStanzaKeys(astrologyEnabled)
  const promise = t(astrologyEnabled ? 'paywall.promise' : 'paywall.promise.layerOff')
  const { openDocument } = useOpenDocument()
  const {
    plan,
    status,
    select,
    commit,
    restorePurchases,
    restoring,
    restoreMessage,
    retryPlans,
    showTrial,
    lines,
    selectedPackage,
    disclosureLine,
  } = usePaywall({ onDismiss: onClose })

  const plansUnreachable = lines.length === 0

  const promiseEntering = reduceMotion
    ? FadeIn.duration(duration.normal)
    : FadeIn.duration(duration.breeze)
        .easing(easing.silk)
        .withInitialValues({ transform: [{ translateY: revealTranslateY }] })

  const eyebrowEntering = reduceMotion
    ? FadeIn.duration(duration.normal)
    : FadeIn.duration(duration.gentle).easing(easing.gentle)

  const trialEntering = reduceMotion
    ? FadeIn.duration(duration.normal)
    : FadeIn.duration(duration.gentle).delay(delay.beat).easing(easing.gentle)

  const stanzaEntering = reduceMotion
    ? FadeIn.duration(duration.normal)
    : FadeIn.duration(duration.gentle)
        .delay(delay.step)
        .easing(easing.gentle)
        .withInitialValues({ transform: [{ translateY: revealTranslateY }] })

  const buildLineEntering = (index: number) => {
    if (reduceMotion) return FadeIn.duration(duration.normal)
    return FadeIn.duration(duration.gentle)
      .delay(delay.block + index * stagger.list)
      .easing(easing.gentle)
      .withInitialValues({ transform: [{ translateY: revealTranslateY }] })
  }

  const wellDelay =
    delay.block + Math.max(lines.length, 1) * stagger.list + duration.gentle
  const wellEntering = reduceMotion
    ? FadeIn.duration(duration.normal)
    : FadeIn.duration(duration.gentle).delay(wellDelay).easing(easing.gentle)

  return (
    <View style={styles.root}>
      <AtmosphereBackground timeOfDay="evening" />

      <View style={styles.closeRow} pointerEvents="box-none">
        <View style={{ paddingTop: insets.top + spacing[2] }}>
          <IconButton
            glyph="back"
            onPress={onClose}
            accessibilityLabel={t('you.settings.action.close')}
          />
        </View>
      </View>

      <View style={styles.shell}>
        <View style={styles.content}>
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={[
              styles.scrollContent,
              { paddingTop: insets.top + spacing[13] },
            ]}
            bounces={false}
            showsVerticalScrollIndicator={false}
          >
            <Animated.Text
              entering={eyebrowEntering}
              style={styles.eyebrow}
              maxFontSizeMultiplier={1.3}
            >
              {t('you.tidesplus.header')}
            </Animated.Text>
            <Animated.Text
              entering={promiseEntering}
              style={styles.promise}
              maxFontSizeMultiplier={1.4}
            >
              {promise}
            </Animated.Text>
            {showTrial ? (
              <Animated.Text
                entering={trialEntering}
                style={styles.trial}
                maxFontSizeMultiplier={1.6}
              >
                {t('paywall.trial')}
              </Animated.Text>
            ) : null}

            <Animated.View entering={stanzaEntering} style={styles.stanza}>
              {stanzaKeys.map((key) => (
                <Text key={key} style={styles.stanzaLine} maxFontSizeMultiplier={1.6}>
                  {t(key)}
                </Text>
              ))}
            </Animated.View>

            {plansUnreachable ? (
              <Animated.View
                entering={buildLineEntering(0)}
                {...(reduceMotion
                  ? {}
                  : { exiting: FadeOut.duration(duration.normal) })}
                style={styles.plansBlock}
              >
                <Text
                  style={styles.plansUnreachable}
                  maxFontSizeMultiplier={1.6}
                >
                  {t('paywall.plans.unreachable')}
                </Text>
                <View style={styles.plansRetry}>
                  <TextLink
                    label={t('paywall.plans.retry')}
                    textStyle={typography.onbGhost}
                    color={colors.text.tertiary}
                    maxFontSizeMultiplier={1.3}
                    onPress={retryPlans}
                  />
                </View>
              </Animated.View>
            ) : (
              <View
                style={styles.packages}
                accessibilityRole="radiogroup"
                accessibilityLabel={promise}
              >
                {lines.map((line, index) => (
                  <Animated.View
                    key={line.plan}
                    entering={buildLineEntering(index)}
                  >
                    <PackageLine
                      name={line.name}
                      price={line.price}
                      {...(line.sub !== undefined ? { sub: line.sub } : {})}
                      {...(line.caption !== undefined
                        ? { caption: line.caption }
                        : {})}
                      selected={plan === line.plan}
                      onSelect={() => select(line.plan)}
                      accessibilityLabel={[
                        line.name,
                        line.price,
                        line.sub,
                        line.caption,
                      ]
                        .filter(Boolean)
                        .join(', ')}
                    />
                  </Animated.View>
                ))}
              </View>
            )}

            <Animated.View
              entering={wellEntering}
              style={[styles.well, { paddingBottom: insets.bottom + spacing[6] }]}
            >
              <View style={styles.ctaRim}>
                <Button
                  label={t(showTrial ? 'paywall.cta' : 'paywall.cta.plain')}
                  onPress={() => {
                    void commit()
                  }}
                  loading={status === 'loading'}
                  disabled={selectedPackage === null}
                />
              </View>

              {status === 'error' ? (
                <Animated.Text
                  entering={FadeIn.duration(duration.gentle).easing(easing.gentle)}
                  style={styles.error}
                  maxFontSizeMultiplier={1.6}
                >
                  {t('paywall.error.store')}
                </Animated.Text>
              ) : null}

              {disclosureLine !== null ? (
                <Text style={styles.disclosure} maxFontSizeMultiplier={1.6}>
                  {disclosureLine}
                </Text>
              ) : null}

              <View style={styles.restoreWrap}>
                <TextLink
                  label={t('paywall.restore')}
                  textStyle={typography.onbGhost}
                  color={colors.text.tertiary}
                  maxFontSizeMultiplier={1.3}
                  disabled={restoring}
                  onPress={() => {
                    void restorePurchases()
                  }}
                />
              </View>

              {restoreMessage !== null ? (
                <Animated.Text
                  entering={FadeIn.duration(duration.gentle).easing(easing.gentle)}
                  style={styles.restoreMessage}
                  maxFontSizeMultiplier={1.6}
                >
                  {t(
                    restoreMessage === 'none-found'
                      ? 'paywall.restore.none'
                      : 'paywall.error.store',
                  )}
                </Animated.Text>
              ) : null}

              <View style={styles.legalWrap}>
                <Text style={styles.legal} maxFontSizeMultiplier={1.6}>
                  {t(
                    showTrial
                      ? 'paywall.legal.footer'
                      : 'paywall.legal.footer.plain',
                  )}
                </Text>
                <View style={styles.legalDivider} />
                <View style={styles.legalLinks}>
                  <TextLink
                    label={t('auth.terms.terms-link')}
                    textStyle={typography.label}
                    color={colors.text.tertiary}
                    maxFontSizeMultiplier={1.6}
                    hitSlop={LEGAL_LINK_HIT_SLOP}
                    onPress={() => {
                      openDocument(termsUrl(locale))
                    }}
                  />
                  <Text style={styles.legalDot} maxFontSizeMultiplier={1.6}>
                    ·
                  </Text>
                  <TextLink
                    label={t('auth.terms.privacy-link')}
                    textStyle={typography.label}
                    color={colors.text.tertiary}
                    maxFontSizeMultiplier={1.6}
                    hitSlop={LEGAL_LINK_HIT_SLOP}
                    onPress={() => {
                      openDocument(privacyUrl(locale))
                    }}
                  />
                </View>
              </View>
            </Animated.View>
          </ScrollView>
        </View>
      </View>
    </View>
  )
}
