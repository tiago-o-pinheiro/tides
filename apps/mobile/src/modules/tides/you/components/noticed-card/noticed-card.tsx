import { useState } from 'react'
import { Text, View } from 'react-native'
import { sizes } from '@tides/styleguide'
import { type Models } from '@tides/models'
import { Plate, QuietAction, SectionHeader } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useTranslate } from '../../../../language'
import { NoticedImpression } from '../../../awareness/components/noticed-impression'
import { usePinnedImpression } from '../../../awareness/hooks/use-pinned-impression'
import { selectYouImpression } from '../../../awareness/lib/select-you-impression'
import { stylesFor } from './styles'

type NoticedCardProps = {
  view: Models.AwarenessView
  onOpenAwareness: () => void
}

type ReviewLinkProps = {
  onPress: () => void
}

const ReviewLink = ({ onPress }: ReviewLinkProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()

  return (
    <View style={styles.all}>
      <QuietAction label={t('you.noticed.all')} tone="tertiary" surface="plate" onPress={onPress} />
    </View>
  )
}

export const NoticedCard = ({ view, onOpenAwareness }: NoticedCardProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const [isBusy, setIsBusy] = useState(false)
  const impression = usePinnedImpression(view, isBusy, selectYouImpression)
  const showsAll = impression?.state === 'confirmed' || view.impressions.length > 1 || view.setAside.length > 0

  return (
    <View style={styles.root}>
      <SectionHeader title={t('awareness.review.title')} />
      <Plate>
        <View style={styles.plateBody}>
          {impression === null ? (
            <Text style={styles.empty} maxFontSizeMultiplier={sizes.fontScaleCeiling.body}>
              {t('awareness.review.empty')}
            </Text>
          ) : (
            <NoticedImpression
              key={impression.key}
              impression={impression}
              view={view}
              onBusyChange={setIsBusy}
              eyebrow={t('awareness.echoes.eyebrow')}
            />
          )}
          {showsAll && (impression !== null || view.setAside.length > 0) ? <ReviewLink onPress={onOpenAwareness} /> : null}
        </View>
      </Plate>
    </View>
  )
}
