import { type ComponentProps } from 'react'
import { Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { radius, sizes, typography } from '@tides/styleguide'
import { Button, Plate, QuietAction } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { AstroArt } from '../../../../common/components/astro-art'
import { useCappedLineHeight } from '../../../../common/hooks/use-capped-line-height'
import { useTranslate } from '../../../language'
import { useAstrologyOffer } from './hooks/use-astrology-offer'
import { stylesFor } from './styles'

export type AstrologyOfferCardProps = {
  patternPresent: boolean
  onOpenAstrology: () => void
  motion?: Pick<ComponentProps<typeof Animated.View>, 'entering' | 'layout'>
}

export const AstrologyOfferCard = ({ patternPresent, onOpenAstrology, motion }: AstrologyOfferCardProps) => {
  const t = useTranslate()
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const offer = useAstrologyOffer(patternPresent, onOpenAstrology)
  const eyebrowLineHeight = useCappedLineHeight(typography.eyebrow.lineHeight, sizes.fontScaleCeiling.eyebrow)
  const titleLineHeight = useCappedLineHeight(typography.title4.lineHeight, sizes.fontScaleCeiling.title)
  const bodyLineHeight = useCappedLineHeight(typography.body.lineHeight, sizes.fontScaleCeiling.body)
  if (!offer.visible) return null
  return (
    <Animated.View {...motion}>
      <Plate inset="none">
        <AstroArt artKey="oferta" aspectRatio={sizes.astro.offerAspect} radius={radius['2xl']} topOnly />
        <View style={styles.content}>
          <Text
            style={[styles.eyebrow, { lineHeight: eyebrowLineHeight }]}
            maxFontSizeMultiplier={sizes.fontScaleCeiling.eyebrow}
          >
            {t('echoes.astro.eyebrow')}
          </Text>
          <Text
            accessibilityRole="header"
            style={[styles.title, { lineHeight: titleLineHeight }]}
            maxFontSizeMultiplier={sizes.fontScaleCeiling.title}
          >
            {t('echoes.astro.title')}
          </Text>
          <Text
            style={[styles.body, { lineHeight: bodyLineHeight }]}
            maxFontSizeMultiplier={sizes.fontScaleCeiling.body}
          >
            {t('echoes.astro.body')}
          </Text>
          <View style={styles.actions}>
            <Button size="compact" variant="secondary" label={t('echoes.astro.add')} onPress={offer.open} />
            <QuietAction tone="tertiary" surface="plate" label={t('echoes.astro.not-now')} onPress={offer.dismiss} />
          </View>
        </View>
      </Plate>
    </Animated.View>
  )
}
